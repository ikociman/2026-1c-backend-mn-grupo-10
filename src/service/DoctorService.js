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

    deleteAvailability(doctor, availability) {
        let updatedDoc = doctor.deleteAvailability(availability);
        return this.updateDoctor(updatedDoc);
    }

    doctorHasHeadquarter(doctor, headquarter) {
        return doctor.getHeadquarters().some(hq => hq.getId() === headquarter.getId())
    }
}
module.exports = DoctorService
