const DoctorRepository = require('../dataBase/DoctorRepository');
const { createLogger, formatForLog } = require('../logging/logger');

const log = createLogger('DoctorService');

class DoctorService {
    constructor({ doctorRepository = DoctorRepository.instance() } = {}) {
        this.doctorRepository = doctorRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getDoctor(id) {
        log.info(`getDoctor start id=${id}`);
        return this.doctorRepository.getDoctorById(id).then((doctor) => {
            log.info(`getDoctor ok id=${id} | ${formatForLog(doctor)}`);
            return doctor;
        });
    }

    updateDoctor(doctor) {
        const id = doctor.getId?.() ?? doctor.id;
        log.info(`updateDoctor start id=${id}`);
        return this.doctorRepository.updateDoctor(doctor).then((d) => {
            log.info(`updateDoctor ok id=${id} | ${formatForLog(d)}`);
            return d;
        });
    }

    doctorHasHeadquarter(doctor, headquarter) {
        const result = doctor.getHeadquarters().some(hq => hq.getId() === headquarter.getId());
        log.info(
            `doctorHasHeadquarter doctorId=${doctor.getId()} headquarterId=${headquarter.getId()} -> ${result}`,
        );
        return result;
    }

    doctorHasProcedure(doctor, procedure) {
        const result = doctor.getProcedures().some(proc => proc.getId() === procedure.getId());
        log.info(
            `doctorHasProcedure doctorId=${doctor.getId()} procedureId=${procedure.getId()} -> ${result}`,
        );
        return result;
    }
}
module.exports = DoctorService
