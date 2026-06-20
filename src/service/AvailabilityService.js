const DoctorRepository = require('../dataBase/DoctorRepository');
const HeadquarterService = require('./HeadquarterService');
const Availability = require('../domain/Availability');
const { AvailabilityResponse } = require("../dto/AvailabilityDto");
const { DoctorResponse } = require('../dto/DoctorDto');
const { ConflictException, BadRequestException, NotFoundException } = require("../exception/HttpException");

class AvailabilityService {
    constructor({ doctorRepository = DoctorRepository.instance(), headquarterService = HeadquarterService.instance() } = {}) {
        this.doctorRepository = doctorRepository;
        this.headquarterService = headquarterService;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }


    createAvailability(id, request) {
        return this.doctorRepository.getDoctorById(id)
            .then(doctor => {
                return this.headquarterService.getHeadquarter(request.headquarterId)
                    .then(headquarter => {
                        if (!this.doctorHasHeadquarter(doctor, headquarter)) {
                            throw new BadRequestException("Doctor does not work at this headquarter")
                        }
                        const availability = new Availability(request.weekDay, request.startTime, request.endTime, headquarter.id);

                        if (this.invalidAvailability(doctor, availability)) {
                            throw new ConflictException("Availability overlaps with existing doctor availability")
                        }
                        doctor.availabilities.push(availability)
                        return this.doctorRepository.updateDoctor(doctor)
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
        return this.doctorRepository.getDoctorById(doctorId).then((d) => {
            const availability = d.availabilities.find(
                (a) => a.weekDay === availabilityWeekDay && a.startTime === availabilityStartTime
            );


            if (!availability) {
                throw new NotFoundException("Requested availability was not found");
            }
            // Actualizo y luego reviso si el doctor presenta conflictos con otras availabilities que ya tenga
            // Asi me ahorro el tener que crear una lista sin el availaibity que quiero modificar y luego llamar invalidAvailability
            if (request.startTime) {
                availability.startTime = request.startTime;
            }

            if (request.endTime) {
                availability.endTime = request.endTime;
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

                return this.doctorRepository.updateDoctor(d)
                    .then(() => AvailabilityResponse.fromAvailability(availability));
            };

            if (request.headquarterId) {
                return this.headquarterService.getHeadquarter(request.headquarterId).then(h => {
                    if (!this.doctorHasHeadquarter(d, h)) {
                        throw new BadRequestException("Doctor does not work at this headquarter")
                    }

                    availability.headquarterId = h.id;
                    return validateDoctorAndSave(d);
                });
            }

            return validateDoctorAndSave(d);
        });
    }

    deleteAvailability(doctorId,
        availabilityWeekDay,
        availabilityStartTime) {
        return this.doctorRepository.getDoctorById(doctorId).then((d) => {
            const availability = d.availabilities.find(
                (a) => a.weekDay === availabilityWeekDay && a.startTime === availabilityStartTime
            );

            if (!availability) {
                throw new NotFoundException("Requested availability was not found");
            }

            d.availabilities = d.availabilities.filter(a =>
                !(a.weekDay === availability.weekDay &&
                    a.startTime === availability.startTime &&
                    a.headquarterId === availability.headquarterId)
            );

            //No verifico sede porque ya se realizan validaciones en el post y patch para que no se creen disponibilidades simultaneas en sedes distintas

            return this.doctorRepository.updateDoctor(d)
                .then(doctor => DoctorResponse.fromDoctor(doctor));
        });
    }



    invalidAvailability(doctor, availability) {
        return doctor.availabilities.some(ava => ava.weekDay === availability.weekDay &&
            this.overlap(ava, availability));
    }

    doctorHasOverlappingAvailabilities(doctor) {
        return doctor.availabilities.some((a1) => {
            return doctor.availabilities
                .filter((a2) => a1.weekDay === a2.weekDay && a1 !== a2)
                .some((a2) => this.overlap(a1, a2));
        });
    }


    overlap(a1, a2) {
        return a1.startTime < a2.endTime && a1.endTime > a2.startTime;
    }

    doctorHasHeadquarter(doctor, headquarter) {
        return doctor.headquartersIds.some(id => id == headquarter.id)
    }

    isAvailable(doctor, headquarter ,timeSlot){
        return  doctor.availabilities.some(availability => {
            const availabilityHqId = availability.headquarterId;
            const matchesHeadquarter = !headquarter || availabilityHqId === headquarter.id;
            return matchesHeadquarter && this.containsTimeSlot(availability, timeSlot);
        });
    }

    findMatchingHeadquarterId(doctor, headquarter, timeSlot) {
        const availability = doctor.availabilities.find(availability => {
            const availabilityHqId = availability.headquarterId;
            const matchesHeadquarter = !headquarter || availabilityHqId === headquarter.id;
            return matchesHeadquarter && this.containsTimeSlot(availability, timeSlot);
        });
        return availability ? availability.headquarterId : null;
    }

    containsTimeSlot(availability, timeSlot) {
        return availability.weekDay === timeSlot.weekDay &&
            availability.startTime <= timeSlot.startTime &&
            availability.endTime >= timeSlot.endTime;
    }
}
module.exports = AvailabilityService
