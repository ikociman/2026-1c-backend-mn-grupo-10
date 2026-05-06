const AppointmentRepository = require('../dataBase/AppointmentRepository');
const PatientService = require('../service/PatientService')
const DoctorService = require('../service/DoctorService')
const AvailabilityService = require('../service/AvailabilityService')
const HeadquarterService = require('../service/HeadquarterService')
const ProcedureService = require('../service/ProcedureService')
const PlanService = require('../service/PlanService')
const {BadRequestException, ConflictException} = require("../exception/HttpException");
const Appointment = require("../domain/Appointment");
const {
    APPOINTMENT_STATE_RESERVED,
    APPOINTMENT_STATE_CONFIRMED,
    APPOINTMENT_STATE_CANCELED,
    APPOINTMENT_STATE_DONE
} = require("../domain/AppointmentState");
const {getDayOfWeek} = require("../domain/WeekDay");
const {coverageMultiplicator} = require("../domain/CoverageLevel");
const AppointmentAvailableDto = require("../controller/model/AppointmentAvailableDto");

class AppointmentService {
    constructor({appointmentRepository = AppointmentRepository.instance(),
                    patientService = PatientService.instance(),
                    doctorService = DoctorService.instance(),
                    availabilityService = AvailabilityService.instance(),
                    headquarterService = HeadquarterService.instance(),
                    procedureService = ProcedureService.instance(),
                    planService = PlanService.instance()} = {}) {
        this.appointmentRepository = appointmentRepository
        this.patientService = patientService
        this.doctorService = doctorService
        this.availabilityService = availabilityService
        this.headquarterService = headquarterService
        this.procedureService = procedureService
        this.planService = planService
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getAppointment(appointmentId) {
        return this.appointmentRepository.getById(appointmentId);
    }

    updateAppointment(appointmentId, changes) {
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => this.validateModificationsInUpdate(appointment, changes)
                .then(() => this.appointmentRepository.updateAppointment(appointmentId, changes)));
    }

    getAppointments(doctorId, patientId, startDate, endDate, state, procedureId) {
        return this.appointmentRepository.getAppointments(doctorId, patientId, startDate, endDate, state, procedureId);
    }

    validateModificationsInUpdate(appointment, changes) {
        const appointmentDate = new Date(appointment.startDate);

        if (appointment?.state === APPOINTMENT_STATE_DONE) {
            return Promise.reject(new BadRequestException('Cannot update an appointment already in DONE state'));
        }

        if (appointmentDate < new Date()) {
            return Promise.reject(new BadRequestException('Cannot update an appointment that has already occurred'));
        }

        if (changes?.state === APPOINTMENT_STATE_CANCELED) {
            return Promise.reject(new BadRequestException('You cannot update an appointment to CANCELED state, use the DELETE endpoint instead'));
        }

        if (changes?.state === APPOINTMENT_STATE_DONE) {
            if (appointmentDate >= new Date()) {
                return Promise.reject(new BadRequestException('You cannot set DONE before the appointment date has passed'));
            }
        }


        return Promise.resolve();
    }

    async createAppointment(request) {
        const doctor = await this.doctorService.getDoctor(request.doctorId)
        const patient = await this.patientService.getPatient(request.patientId)
        const headquarter = await this.headquarterService.getHeadquarter(request.headquarterId)
        const procedure = await this.procedureService.getProcedure(request.procedureId)
        await this.validateAppointment(doctor, headquarter, procedure, request)
        const cost = this.getAppointmentCost(patient, procedure)
        const appointment = new Appointment(null, doctor, patient, request.dateHour, procedure.getMinutesDuration(),
            headquarter, procedure,  APPOINTMENT_STATE_RESERVED, [], cost)
        return this.appointmentRepository.save(appointment)

    }

    async validateAppointment(doctor, headquarter, procedure, request) {
        if(!this.doctorService.doctorHasProcedure(doctor, procedure)){
            throw new BadRequestException("Doctor does not perform the requested procedure")
        }
        const dateObj = new Date(request.dateHour);
        const startTimeStr = dateObj.toISOString().substring(11, 16);
        const endTime = this.getEndHour(request.dateHour, procedure)
        const endTimeStr = endTime.toISOString().substring(11, 16);
        const timeSlot = {weekDay: getDayOfWeek(request.dateHour), startTime: startTimeStr, endTime: endTimeStr};
        if (!this.availabilityService.isAvailable(doctor, headquarter, timeSlot)) {
            throw new BadRequestException("Doctor is not available at the requested time and headquarter")
        }
        if (!(await this.validAppointment(doctor, request.dateHour, procedure.getMinutesDuration()))) {
            throw new BadRequestException("Doctor is not available at the requested time and headquarter")
        }
    }

    async validAppointment(doctor, dateHour, minuteDuration) {
        const blockingStates = [APPOINTMENT_STATE_RESERVED, APPOINTMENT_STATE_CONFIRMED];
        const appointments = await this.getAppointments(doctor.getId());
        const requestStart = new Date(dateHour);
        const requestEnd = this.getEndHour(dateHour, minuteDuration);

        const overlaps = (appointment) => {
            const existingStart = new Date(appointment.getDateHour());
            const existingEnd = this.getEndHour(
                appointment.getDateHour(),
                appointment.getProcedure().getMinutesDuration());
            return existingStart < requestEnd && existingEnd > requestStart;
        };

        return !appointments
            .filter((a) => blockingStates.includes(a.getState()))
            .some(overlaps);
    }

    getEndHour(dateHour, minuteDuration){
        return  new Date(new Date(dateHour).getTime()
            + minuteDuration * 60000);
    }

    getAppointmentCost(patient, procedure){
        const coverageLevel = this.planService.getCoverageLevel(patient.getPlan(), procedure)
        return procedure.getCost() * coverageMultiplicator(coverageLevel)
    }

    isCancelable(appointment){
        const validStatesForDelete = [APPOINTMENT_STATE_RESERVED, APPOINTMENT_STATE_CONFIRMED];
        if (!validStatesForDelete.includes(appointment.state)) {
            return Promise.reject(
                new ConflictException(`Cannot cancel appointment in ${appointment.state} state`)
            );
        }
        return Promise.resolve(appointment);
    }

    deleteAppointment(appointmentId) {
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => this.isCancelable(appointment))
            .then((appointment) => {
                appointment.state = APPOINTMENT_STATE_CANCELED;
                return this.appointmentRepository.updateAppointment(appointmentId,appointment);
            });
    }


    async getAvailableAppointments(patientId, procedureId, doctorId, headquarterId, dateRangeFrom, dateRangeTo) {
        const patient = await this.patientService.getPatient(patientId);
        const procedure = await this.procedureService.getProcedure(procedureId);
        let doctor = null
        if(doctorId){
            doctor = await this.doctorService.getDoctor(doctorId);
        }
        let headquarter = null
        if(headquarterId) {
            headquarter = await this.headquarterService.getHeadquarter(headquarterId);
        }
        return await this.filterAvailableAppointments(patient, procedure, doctor, headquarter, dateRangeFrom, dateRangeTo);
    }

    async filterAvailableAppointments(patient, procedure, doctor, headquarter, dateRangeFrom, dateRangeTo) {
        const appointmentsCost = this.getAppointmentCost(patient, procedure);
        let doctors = doctor ? [doctor] : this.doctorService.getDoctorsByProcedure(procedure)
        doctors = doctors.filter(d =>
            !headquarter || d.getHeadquarter().getId() === headquarter.getId())
        const slots = this.buildTimeSlotsBetween(dateRangeFrom, dateRangeTo, procedure.getMinutesDuration());
        const perDoctor = await Promise.all(doctors.map((d) =>
            this.getAllAvailableAppointmentsForDoctor(
                d, procedure, headquarter, patient, slots, appointmentsCost)));
        return perDoctor.flat();
    }


    buildTimeSlotsBetween(dateRangeFrom, dateRangeTo, durationMinutes) {
        const durationMs = durationMinutes * 60000;
        const startMs = new Date(dateRangeFrom).getTime();
        const endMs = new Date(dateRangeTo).getTime();
        const slots = [];
        for (let t = startMs; t + durationMs <= endMs; t += durationMs) {
            slots.push({ start: new Date(t), end: new Date(t + durationMs) });
        }
        return slots;
    }

    createAppointmentAvailable(patient, doctor, cost, procedure, dateHour, headquarter){
        return new AppointmentAvailableDto(doctor, dateHour, procedure.getMinutesDuration(),
            headquarter, procedure, cost)
    }

    async getAllAvailableAppointmentsForDoctor(doctor, procedure, headquarter, patient, slots, cost) {
        const out = [];
        for (const slot of slots) {
            const timeSlot = {
                weekDay: getDayOfWeek(slot.start),
                startTime: slot.start.toISOString().substring(11, 16),
                endTime: slot.end.toISOString().substring(11, 16)
            };
            if (!this.availabilityService.isAvailable(doctor, headquarter, timeSlot)) {
                continue;
            }
            if (!(await this.validAppointment(doctor, slot.start, procedure.getMinutesDuration()))) {
                continue;
            }
            out.push(this.createAppointmentAvailable(patient, doctor, cost, procedure, slot.start, headquarter));
        }
        return out;
    }
}

module.exports = AppointmentService
