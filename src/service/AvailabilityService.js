const DoctorService = require('../service/DoctorService');
const Availability = require("../domain/Availability");
const {ConflictException} = require("../exception/HttpException");

class AvailabilityService {
    constructor({doctorService = DoctorService.instance()} = {}) {
        this.doctorService = doctorService;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }


    createAvailability(id, request) {
        return this.doctorService.getDoctor(id)
            .then(doctor => {
                const availability = new Availability(request.weekDay, request.startTime, request.endTime)
                if(this.invalidAvailability(doctor, availability)){
                    throw new ConflictException("Availability overlaps with existing doctor availability")
                }
                doctor.addAvailability(availability)
                return this.doctorService.updateDoctor(doctor)
            })
    }

    //TODO chusmear esto despues para agregar promise tambien al update y ver que le respondo al controller =)

    invalidAvailability(doctor, availability){
        return doctor.getAvailabilities().some(ava => ava.getWeekDay() === availability.getWeekDay() &&
            this.overlap(ava, availability))
    }

    overlap(a1, a2) {
        return a1.getStartDate() < a2.getEndDate() && a1.getEndDate() > a2.getStartDate();
    }
}
module.exports = AvailabilityService
