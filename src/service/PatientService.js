const UserRepository = require('../dataBase/PatientRepository');
const { createLogger, formatForLog } = require('../logging/logger');

const log = createLogger('PatientService');

class PatientService {
    constructor({userRepository = UserRepository.instance()} = {}) {
        this.userRepository = userRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getPatient(id) {
        log.info(`getPatient start id=${id}`);
        return this.userRepository.getPatientById(id).then((patient) => {
            log.info(`getPatient ok id=${id} | ${formatForLog(patient)}`);
            return patient;
        });
    }

}
module.exports = PatientService
