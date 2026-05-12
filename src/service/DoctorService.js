const DoctorRepository = require('../dataBase/DoctorRepository');
const { DoctorResponse } = require('../dto/DoctorDto');

class DoctorService {
    constructor({ doctorRepository = DoctorRepository.instance() } = {}) {
        this.doctorRepository = doctorRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getDoctor(id) {
        return this.doctorRepository.getDoctorById(id)
            .then(doctor => DoctorResponse.fromDoctor(doctor));
    }

    async updateDoctor(doctor) {
        return this.doctorRepository.updateDoctor(doctor)
            .then(doctor => DoctorResponse.fromDoctor(doctor));
    }

    doctorHasHeadquarter(doctor, headquarter) {
        return doctor.getHeadquarters().some(hq => hq.getId() === headquarter.getId())
    }

    doctorHasProcedure(doctor, procedure) {
        return doctor.getProcedures().some(proc => proc.getCode() === procedure.getCode())
    }

    async getDoctorsByProcedure(procedureId) {
        return this.doctorRepository.getDoctorsByProcedure(procedureId)
    }

}
module.exports = DoctorService
