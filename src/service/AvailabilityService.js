const DoctorService = require('../service/DoctorService');
const HeadquarterService = require('./HeadquarterService');
const Availability = require("../domain/Availability");
const { ConflictException, BadRequestException, NotFoundException } = require("../exception/HttpException");
const { createLogger, formatForLog } = require("../logging/logger");
const { Events } = require("../logging/events");

const log = createLogger('AvailabilityService');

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
        log.info(
            `createAvailability start doctorId=${id} weekDay=${request.weekDay} ${request.startTime}-${request.endTime} headquarterId=${request.headquarterId}`,
        );
        return this.doctorService.getDoctor(id)
            .then(doctor => {
                return this.headquarterService.getHeadquarter(request.headquarterId)
                    .then(headquarter => {
                        if (!this.doctorService.doctorHasHeadquarter(doctor, headquarter)) {
                            log.warn(
                                `createAvailability rejected (doctor not at headquarter) | ${formatForLog({ doctor, headquarter, request })}`,
                            );
                            throw new BadRequestException("Doctor does not work at this headquarter")
                        }
                        const availability = new Availability(request.weekDay, request.startTime, request.endTime, headquarter)
                        if (this.invalidAvailability(doctor, availability)) {
                            log.warn(
                                `createAvailability rejected (overlap) | ${formatForLog({ doctor, newAvailability: availability, request })}`,
                            );
                            throw new ConflictException("Availability overlaps with existing doctor availability")
                        }
                        doctor.addAvailability(availability)
                        return Promise.resolve(this.doctorService.updateDoctor(doctor))
                            .then((updatedDoctor) => {
                                log.info(`${Events.AVAILABILITY_CREATED} | ${formatForLog(updatedDoctor)}`);
                                return updatedDoctor;
                            });
                    })
            })
    }

    modifyAvailability(
        doctorId,
        availabilityWeekDay,
        availabilityStartTime,
        request,
    ) {
        log.info(
            `modifyAvailability start doctorId=${doctorId} slot=${availabilityWeekDay} ${availabilityStartTime}`,
        );
        return this.doctorService.getDoctor(doctorId).then((d) => {
            const availability = d
                .getAvailabilities()
                .find(
                    (a) =>
                        a.weekDay === availabilityWeekDay &&
                        a.startTime === availabilityStartTime
                );


            if (!availability) {
                log.warn(
                    `modifyAvailability rejected (slot not found) | ${formatForLog({ doctorId, doctor: d, availabilityWeekDay, availabilityStartTime, request })}`,
                );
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
                    log.warn(
                        `modifyAvailability rejected (start after end) | ${formatForLog({ doctor: d, availability, request })}`,
                    );
                    throw new BadRequestException("Availability start time must be before end time")
                }

                if (this.doctorHasOverlappingAvailabilities(d)) {
                    log.warn(
                        `modifyAvailability rejected (overlap) | ${formatForLog({ doctor: d, availability, request })}`,
                    );
                    throw new ConflictException(
                        "Availability overlaps with existing doctor availability in the same day",
                    );
                }

                return Promise.resolve(this.doctorService.updateDoctor(d)).then((updated) => {
                    log.info(`${Events.AVAILABILITY_MODIFIED} | ${formatForLog(updated)}`);
                    return updated;
                });
            };

            if (request.headquarterId) {
                return this.headquarterService.getHeadquarter(request.headquarterId).then(h => {
                    if (!this.doctorService.doctorHasHeadquarter(d, h)) {
                        log.warn(
                            `modifyAvailability rejected (doctor not at new headquarter) | ${formatForLog({ doctor: d, headquarter: h, availability, request })}`,
                        );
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
        log.info(
            `deleteAvailability start doctorId=${doctorId} slot=${availabilityWeekDay} ${availabilityStartTime}`,
        );
        return this.doctorService.getDoctor(doctorId).then((d) => {
            const availability = d
                .getAvailabilities()
                .find(
                    (a) =>
                        a.weekDay == availabilityWeekDay &&
                        a.startTime == availabilityStartTime
                );

            if (!availability) {
                log.warn(
                    `deleteAvailability rejected (slot not found) | ${formatForLog({ doctorId, doctor: d, availabilityWeekDay, availabilityStartTime })}`,
                );
                throw new NotFoundException("Requested availability was not found");
            }

            d.availabilities = d.availabilities.filter(a => {
                return !(a.weekDay === availability.weekDay &&
                    a.startTime === availability.startTime &&
                    a.headquarterId === availability.headquarterId);
            });

            //No verifico sede porque ya se realizan validaciones en el post y patch para que no se creen disponibilidades simultaneas en sedes distintas

            return Promise.resolve(this.doctorService.updateDoctor(d))
                .then((doctor) => {
                    log.info(`${Events.AVAILABILITY_DELETED} | ${formatForLog(doctor)}`);
                    return doctor;
                });
        });
    }



    invalidAvailability(doctor, availability) {
        log.debug(
            `invalidAvailability doctorId=${doctor.getId()} weekDay=${availability.getWeekDay()} ${availability.getStartTime()}-${availability.getEndTime()}`,
        );
        const bad = doctor.getAvailabilities().some(ava => ava.getWeekDay() === availability.getWeekDay() &&
            this.overlap(ava, availability));
        log.debug(`invalidAvailability result doctorId=${doctor.getId()} overlaps=${bad}`);
        return bad;
    }

    doctorHasOverlappingAvailabilities(doctor) {
        log.debug(`doctorHasOverlappingAvailabilities start doctorId=${doctor.getId()}`);
        const result = doctor.getAvailabilities().some((a1) => {
            return doctor
                .getAvailabilities()
                .filter((a2) => a1.getWeekDay() === a2.getWeekDay() && a1 !== a2)
                .some((a2) => this.overlap(a1, a2));
        });
        log.debug(`doctorHasOverlappingAvailabilities doctorId=${doctor.getId()} -> ${result}`);
        return result;
    }


    overlap(a1, a2) {
        log.debug(`overlap ${a1.getWeekDay()} ${a1.getStartTime()}-${a1.getEndTime()} vs ${a2.getStartTime()}-${a2.getEndTime()}`);
        return a1.getStartTime() < a2.getEndTime() && a1.getEndTime() > a2.getStartTime();
    }

    isAvailable(doctor, headquarter ,timeSlot){
        log.info(
            `isAvailable start doctorId=${doctor.getId()} headquarterId=${headquarter.getId()} weekDay=${timeSlot.weekDay} ${timeSlot.startTime}-${timeSlot.endTime}`,
        );
        const ok = doctor.getAvailabilities().some(availability =>
            availability.getHeadquarter().getId() === headquarter.getId() && this.containsTimeSlot(availability, timeSlot));
        log.info(
            `isAvailable doctorId=${doctor.getId()} -> ${ok} | ${formatForLog({ doctor, headquarter, timeSlot })}`,
        );
        return ok;
    }

    containsTimeSlot(availability, timeSlot) {
        log.debug(
            `containsTimeSlot weekDay=${timeSlot.weekDay} need=${timeSlot.startTime}-${timeSlot.endTime} window=${availability.getStartTime()}-${availability.getEndTime()}`,
        );
        return availability.getWeekDay() === timeSlot.weekDay &&
            availability.getStartTime() <= timeSlot.startTime &&
            availability.getEndTime() >= timeSlot.endTime;
    }
}
module.exports = AvailabilityService
