const DoctorRepository = require('../dataBase/DoctorRepository');

class DoctorService {
    constructor({ doctorRepository = DoctorRepository.instance() } = {}) {
        this.doctorRepository = doctorRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctor(id) {
        return this.doctorRepository.getDoctorById(id)
    }

    updateDoctor(doctor) {
        return this.doctorRepository.updateDoctor(doctor)
    }

    doctorHasHeadquarter(doctor, headquarter) {
        return doctor.getHeadquarters().some(hq => hq.getId() === headquarter.getId())
    }

    doctorHasProcedure(doctor, procedure) {
        return doctor.getProcedures().some(proc => proc.getCode() === procedure.getCode())
    }

    getDoctorsByProcedure(procedure) {
        return this.doctorRepository.getDoctorsByProcedure(procedure)
    }

}
module.exports = DoctorService
