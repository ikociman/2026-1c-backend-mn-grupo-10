const DoctorRepository = require('../dataBase/DoctorRepository');
const { DoctorResponse } = require('../dto/DoctorDto');
const UserService = require('../service/UserService');
const ProcedureService = require('../service/ProcedureService');
const HeadquarterService = require('../service/HeadquarterService');

class DoctorService {
    constructor({ doctorRepository = DoctorRepository.instance(),
                    userService = UserService.instance(),
                    procedureService = ProcedureService.instance(),
                    headquarterService = HeadquarterService.instance()} = {})
    {
        this.doctorRepository = doctorRepository;
        this.userService = userService;
        this.procedureService = procedureService;
        this.headquarterService = headquarterService;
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

    async getAllDoctors() {
        return this.doctorRepository.getAllDoctors()
            .then(doctors => doctors.map(doctor => DoctorResponse.fromDoctor(doctor)));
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

    async createDoctor(request) {
        await this.userService.getUserById(request.userId)
        await this.procedureService.validateProceduresCodes(request.proceduresCodes)
        await this.headquarterService.validateHeadquartersIds(request.headquartersIds)
        return await this.doctorRepository.saveDoctor(request)
    }

}
module.exports = DoctorService
