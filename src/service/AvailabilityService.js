const DoctorService = require('../service/DoctorService');
const HeadquarterService = require('./HeadquarterService');
const Availability = require("../domain/Availability");
const { AvailabilityResponse } = require("../dto/AvailabilityDto");
const { ConflictException, BadRequestException, NotFoundException } = require("../exception/HttpException");

class AvailabilityService {
    constructor({ doctorService = DoctorService.instance(), headquarterService = HeadquarterService.instance() } = {}) {
        this.doctorService = doctorService;
        this.headquarterService = headquarterService;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }


    createAvailability(id, request) {
        return this.doctorService.getDoctor(id)
            .then(doctor => {
                return this.headquarterService.getHeadquarter(request.headquarterId)
                    .then(headquarter => {
                        if (!this.doctorService.doctorHasHeadquarter(doctor, headquarter)) {
                            throw new BadRequestException("Doctor does not work at this headquarter")
                        }
                        const availability = new Availability(request.weekDay, request.startTime, request.endTime, headquarter)
                        if (this.invalidAvailability(doctor, availability)) {
                            throw new ConflictException("Availability overlaps with existing doctor availability")
                        }
                        doctor.addAvailability(availability)
                        return this.doctorService.updateDoctor(doctor)
                            .then(() => AvailabilityResponse.fromAvailability(availability))
                    })
            })
    }

    modifyAvailability(
        doctorId,
        availabilityWeekDay,
        availabilityStartTime,
        request,
    ) {
        return this.doctorService.getDoctor(doctorId).then((d) => {
            const availability = d
                .getAvailabilities()
                .find(
                    (a) =>
                        a.weekDay === availabilityWeekDay &&
                        a.startTime === availabilityStartTime
                );


            if (!availability) {
                throw new NotFoundException("Requested availability was not found");
            }
            // Actualizo y luego reviso si el doctor presenta conflictos con otras availabilities que ya tenga
            // Asi me ahorro el tener que crear una lista sin el availaibity que quiero modificar y luego llamar invalidAvailability
            if (request.startTime) {
                availability.setStartTime(request.startTime);
            }

            if (request.endTime) {
                availability.setEndTime(request.endTime);
            }

            // aca preferiria usar async para no hacer esta cosa horrible la verdad
            const validateDoctorAndSave = (d) => {
                if (availability.startTime >= availability.endTime) {
                    throw new BadRequestException("Availability start time must be before end time")
                }

                if (this.doctorHasOverlappingAvailabilities(d)) {
                    throw new ConflictException(
                        "Availability overlaps with existing doctor availability in the same day",
                    );
                }

                return this.doctorService.updateDoctor(d)
                    .then(() => AvailabilityResponse.fromAvailability(availability));
            };

            if (request.headquarterId) {
                return this.headquarterService.getHeadquarter(request.headquarterId).then(h => {
                    if (!this.doctorService.doctorHasHeadquarter(d, h)) {
                        throw new BadRequestException("Doctor does not work at this headquarter")
                    }

                    availability.setHeadquarter(h);
                    return validateDoctorAndSave(d);
                });
            }

            return validateDoctorAndSave(d);
        });
    }

    deleteAvailability(doctorId,
        availabilityWeekDay,
        availabilityStartTime) {
        return this.doctorService.getDoctor(doctorId).then((d) => {
            const availability = d
                .getAvailabilities()
                .find(
                    (a) =>
                        a.weekDay == availabilityWeekDay &&
                        a.startTime == availabilityStartTime
                );

            if (!availability) {
                throw new NotFoundException("Requested availability was not found");
            }

            d.availabilities = d.availabilities.filter(a => {
                return !(a.weekDay === availability.weekDay &&
                    a.startTime === availability.startTime &&
                    a.headquarterId === availability.headquarterId);
            });

            //No verifico sede porque ya se realizan validaciones en el post y patch para que no se creen disponibilidades simultaneas en sedes distintas

            return this.doctorService.updateDoctor(d);
        });
    }



    invalidAvailability(doctor, availability) {
        return doctor.getAvailabilities().some(ava => ava.getWeekDay() === availability.getWeekDay() &&
            this.overlap(ava, availability))
    }

    doctorHasOverlappingAvailabilities(doctor) {
        return doctor.getAvailabilities().some((a1) => {
            return doctor
                .getAvailabilities()
                .filter((a2) => a1.getWeekDay() === a2.getWeekDay() && a1 !== a2)
                .some((a2) => this.overlap(a1, a2));
        });
    }


    overlap(a1, a2) {
        return a1.getStartTime() < a2.getEndTime() && a1.getEndTime() > a2.getStartTime();
    }

    isAvailable(doctor, headquarter ,timeSlot){
        return doctor.getAvailabilities().some(availability => {
            const h = availability.getHeadquarter();
            const availabilityHqId = typeof h === 'string' ? h : h.getId?.();
            const matchesHeadquarter = !headquarter || availabilityHqId === headquarter.getId();
            return matchesHeadquarter && this.containsTimeSlot(availability, timeSlot);
        });
    }

    containsTimeSlot(availability, timeSlot) {
        return availability.getWeekDay() === timeSlot.weekDay &&
            availability.getStartTime() <= timeSlot.startTime &&
            availability.getEndTime() >= timeSlot.endTime;
    }
}
module.exports = AvailabilityService
