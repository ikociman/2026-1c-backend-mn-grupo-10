const DoctorService = require('../service/DoctorService');
const HeadquarterService = require('../service/HeadquearterService');
const Availability = require("../domain/Availability");
const {ConflictException, BadRequestException} = require("../exception/HttpException");

class AvailabilityService {
    constructor({doctorService = DoctorService.instance(), headquarterService = HeadquarterService.instance()} = {}) {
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
                        if(!this.doctorService.doctorHasHeadquarter(doctor, headquarter)){
                            throw new BadRequestException("Doctor does not work at this headquarter")
                        }
                        const availability = new Availability(request.weekDay, request.startTime, request.endTime, headquarter)
                        if(this.invalidAvailability(doctor, availability)){
                            throw new ConflictException("Availability overlaps with existing doctor availability")
                        }
                        doctor.addAvailability(availability)
                        return this.doctorService.updateDoctor(doctor)
                    })
            })
    }


    invalidAvailability(doctor, availability){
        return doctor.getAvailabilities().some(ava => ava.getWeekDay() === availability.getWeekDay() &&
            this.overlap(ava, availability))
    }

    overlap(a1, a2) {
        return a1.getStartTime() < a2.getEndTime() && a1.getEndTime() > a2.getStartTime();
    }
}
module.exports = AvailabilityService
