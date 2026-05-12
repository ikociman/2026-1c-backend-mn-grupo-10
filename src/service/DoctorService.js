const DoctorRepository = require('../dataBase/DoctorRepository');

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
    }

    async updateDoctor(doctor) {
        return this.doctorRepository.updateDoctor(doctor)
    }

    doctorHasHeadquarter(doctor, headquarter) {
        const hid = headquarter.getId();
        return doctor.getHeadquarters().some((hq) => {
            const hqId = typeof hq === 'string' ? hq : hq.getId?.();
            return hqId === hid;
        });
    }

    doctorHasProcedure(doctor, procedure) {
        return doctor.getProcedures().some(proc => proc.getCode() === procedure.getCode())
    }

    async getDoctorsByProcedure(procedureId) {
        return this.doctorRepository.getDoctorsByProcedure(procedureId)
    }

}
module.exports = DoctorService
