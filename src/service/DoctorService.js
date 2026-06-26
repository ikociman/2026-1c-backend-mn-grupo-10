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

    async getDoctors() {
        return this.doctorRepository.getDoctors()
            .then(doctores => doctores.map(doctor => DoctorResponse.fromDoctor(doctor)));
    }

    async getDoctorByUserId(userId) {
        return this.doctorRepository.getDoctorByUserId(userId)
            .then(doctor => DoctorResponse.fromDoctor(doctor));
    }

    async updateDoctor(doctor) {
        return this.doctorRepository.updateDoctor(doctor)
            .then(doctor => DoctorResponse.fromDoctor(doctor));
    }

    doctorHasHeadquarter(doctor, headquarter) {
        return doctor.headquartersIds.some(id => id == headquarter.id)
    }

    doctorHasProcedure(doctor, procedure) {
        return doctor.proceduresCodes.some(code => code === procedure.code)
    }

    async getDoctorsByProcedure(procedureId) {
        return this.doctorRepository.getDoctorsByProcedure(procedureId)
            .then(doctors => doctors.map(doctor => DoctorResponse.fromDoctor(doctor)));
    }

}
module.exports = DoctorService
