const DoctorService = require('../service/DoctorService');
const Availability = require("../domain/Availability");
const HttpException = require("../Exception/HttpException");

class AvailabilityService {
    constructor({doctorService = DoctorService.instance()} = {}) {
        this.doctorService = doctorService;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }


    postAvailability(request) {
        const doctor = this.doctorService.getDoctor(request.doctorId)
        const availability = new Availability(request.weekDay, request.startTime, request.endTime)
        if(this.invalidAvailability(doctor, availability)){
            throw new HttpException("Availability overlaps with existing doctor availability", 409)
        } else {
            doctor.addAvailability(availability)
            this.doctorService.updateDoctor(doctor)
        }
    }

    invalidAvailability(doctor, availability){
        return doctor.getAvailabilities().some(ava => ava.getWeekDay() === availability.getWeekDay() &
            this.overlap(ava, availability))
    }

    overlap(a1, a2) {
        return a1.getStartDate() < a2.getEndDate() && a1.getEndDate() > a2.getStartDate();
    }
}
module.exports = AvailabilityService
