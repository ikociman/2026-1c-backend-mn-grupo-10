const DoctorRepository = require('../dataBase/DoctorRepository');
const NotFoundException = require("../Exception/NotFoundException");

class DoctorService {
    constructor({doctorRepository = DoctorRepository.instance()} = {}) {
        this.doctorRepository = doctorRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctor(id){
        const doctor = this.doctorRepository.getDoctor(id)
        if(!doctor){
            throw new NotFoundException(`Doctor with id ${id} not found`)
        }
        return doctor
    }

    updateDoctor(doctor) {
        this.doctorRepository.updateDoctor(doctor)
    }
}
module.exports = DoctorService
