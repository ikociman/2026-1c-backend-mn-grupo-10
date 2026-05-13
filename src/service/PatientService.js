const UserRepository = require('../dataBase/PatientRepository');
const { PatientResponse } = require('../dto/PatientDto');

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
            .then((patient) => PatientResponse.fromPatient(patient));
    }

    async getPatientByUserId(userId){
        return this.userRepository.getPatientByUserId(userId)
            .then((patient) => PatientResponse.fromPatient(patient));
    }

}
module.exports = PatientService
