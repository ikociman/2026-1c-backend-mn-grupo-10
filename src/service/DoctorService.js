const DoctorRepository = require('../dataBase/DoctorRepository');
const NotFoundException = require("../exception/HttpException");

class DoctorService {
    constructor({doctorRepository = DoctorRepository.instance()} = {}) {
        this.doctorRepository = doctorRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctor(id){
        return this.doctorRepository.getDoctorById(id)
    }

    updateDoctor(doctor) {
        return this.doctorRepository.updateDoctor(doctor)
    }
}
module.exports = DoctorService
