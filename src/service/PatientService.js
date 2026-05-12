const UserRepository = require('../dataBase/PatientRepository');

class PatientService {
    constructor({userRepository = UserRepository.instance()} = {}) {
        this.userRepository = userRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getPatient(id){
        return this.userRepository.getPatientById(id)
    }

}
module.exports = PatientService
