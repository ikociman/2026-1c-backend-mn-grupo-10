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
const { createLogger, formatForLog } = require("../logging/logger");
const { Events } = require("../logging/events");

const log = createLogger('AppointmentService');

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
        log.info(`getAppointment start id=${appointmentId}`);
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => {
                log.info(`${Events.APPOINTMENT_LOADED} | ${formatForLog(appointment)}`);
                return appointment;
            });
    }

    updateAppointment(appointmentId, changes) {
        log.info(`updateAppointment start id=${appointmentId} fields=${Object.keys(changes || {}).join(',')}`);
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => this.validateModificationsInUpdate(appointment, changes)
                .then(() => this.appointmentRepository.updateAppointment(appointmentId, changes)))
            .then((updated) => {
                log.info(`${Events.APPOINTMENT_UPDATED} | ${formatForLog(updated)}`);
                return updated;
            });
    }

    getAppointments(doctorId, patientId, startDate, endDate, state, procedureId) {
        log.info(
            `getAppointments start doctorId=${doctorId ?? '-'} patientId=${patientId ?? '-'} state=${state ?? '-'} procedureId=${procedureId ?? '-'}`,
        );
        return this.appointmentRepository
            .getAppointments(doctorId, patientId, startDate, endDate, state, procedureId)
            .then((rows) => {
                log.info(`getAppointments ok count=${rows.length} | ${formatForLog(rows)}`);
                return rows;
            });
    }

    validateModificationsInUpdate(appointment, changes) {
        const aid = appointment?.id ?? appointment?.getId?.();
        log.info(`validateModificationsInUpdate start appointmentId=${aid} state=${appointment?.state}`);
        const appointmentDate = new Date(appointment.startDate);

        if (appointment?.state === APPOINTMENT_STATE_DONE) {
            log.warn(`validateModificationsInUpdate rejected (already DONE) | ${formatForLog({ appointment, changes })}`);
            return Promise.reject(new BadRequestException('Cannot update an appointment already in DONE state'));
        }

        if (appointmentDate < new Date()) {
            log.warn(`validateModificationsInUpdate rejected (past date) | ${formatForLog({ appointment, changes })}`);
            return Promise.reject(new BadRequestException('Cannot update an appointment that has already occurred'));
        }

        if (changes?.state === APPOINTMENT_STATE_CANCELED) {
            log.warn(`validateModificationsInUpdate rejected (cancel via PATCH) | ${formatForLog({ appointment, changes })}`);
            return Promise.reject(new BadRequestException('You cannot update an appointment to CANCELED state, use the DELETE endpoint instead'));
        }

        if (changes?.state === APPOINTMENT_STATE_DONE) {
            if (appointmentDate >= new Date()) {
                log.warn(`validateModificationsInUpdate rejected (DONE too early) | ${formatForLog({ appointment, changes })}`);
                return Promise.reject(new BadRequestException('You cannot set DONE before the appointment date has passed'));
            }
        }

        log.info(`validateModificationsInUpdate ok | ${formatForLog({ appointment, changes })}`);
        return Promise.resolve();
    }

    async createAppointment(request) {
        log.info(
            `createAppointment start doctorId=${request.doctorId} patientId=${request.patientId} procedureId=${request.procedureId} headquarterId=${request.headquarterId}`,
        );
        const doctor = await this.doctorService.getDoctor(request.doctorId)
        const patient = await this.patientService.getPatient(request.patientId)
        const headquarter = await this.headquarterService.getHeadquarter(request.headquarterId)
        const procedure = await this.procedureService.getProcedure(request.procedureId)
        await this.validateAppointment(doctor, headquarter, procedure, request)
        const cost = this.getAppointmentCost(patient, procedure)
        const appointment = new Appointment(null, doctor, patient, request.dateHour, procedure.getMinutesDuration(),
            headquarter, procedure,  APPOINTMENT_STATE_RESERVED, [], cost)
        const saved = await this.appointmentRepository.save(appointment);
        log.info(`${Events.APPOINTMENT_CREATED} | ${formatForLog(saved)}`);
        return saved;

    }

    async validateAppointment(doctor, headquarter, procedure, request) {
        log.info(
            `validateAppointment start doctorId=${doctor.getId()} procedureId=${procedure.getId()} headquarterId=${headquarter.getId()} dateHour=${request.dateHour}`,
        );
        if(!this.doctorService.doctorHasProcedure(doctor, procedure)){
            log.warn(
                `validateAppointment rejected (doctor lacks procedure) | ${formatForLog({ doctor, headquarter, procedure, request })}`,
            );
            throw new BadRequestException("Doctor does not perform the requested procedure")
        }
        const dateObj = new Date(request.dateHour);
        const startTimeStr = dateObj.toISOString().substring(11, 16);
        const endTime = this.getEndHour(request.dateHour, procedure)
        const endTimeStr = endTime.toISOString().substring(11, 16);
        const timeSlot = {weekDay: getDayOfWeek(request.dateHour), startTime: startTimeStr, endTime: endTimeStr};
        const slotAvailable = this.availabilityService.isAvailable(doctor, headquarter, timeSlot);
        const hasConflict = await this.invalidAppointment(doctor,request,procedure);
        if(!slotAvailable || hasConflict){
            log.warn(
                `validateAppointment rejected (slot unavailable or overlap) | ${formatForLog({
                    doctor, headquarter, procedure, request, timeSlot, slotAvailable, hasConflict,
                })}`,
            );
            throw new BadRequestException("Doctor is not available at the requested time and headquarter")
        }
        log.info(`validateAppointment ok | ${formatForLog({ doctor, headquarter, procedure, request })}`);
    }

    async invalidAppointment(doctor,request, procedure){
        log.debug(`invalidAppointment start doctorId=${doctor.getId()}`);
        const appointments = await this.getAppointments(doctor.getId());
        const conflict = appointments.some(appointment => {
            const existingStart = new Date(appointment.getDateHour());
            const existingEnd = this.getEndHour(appointment.getDateHour(), appointment.getProcedure());
            const requestStart = new Date(request.dateHour);
            const requestEnd = this.getEndHour(request.dateHour, procedure);

            return existingStart <= requestEnd && existingEnd >= requestStart;
        });
        log.debug(`invalidAppointment done doctorId=${doctor.getId()} conflict=${conflict}`);
        return conflict;
    }


    getEndHour(dateHour, procedure){
        log.debug(`getEndHour dateHour=${dateHour} durationMin=${procedure.getMinutesDuration()}`);
        return  new Date(new Date(dateHour).getTime()
            + procedure.getMinutesDuration() * 60000);
    }

    getAppointmentCost(patient, procedure){
        log.info(`getAppointmentCost start patientId=${patient.getId()} procedureId=${procedure.getId()}`);
        const coverageLevel = this.planService.getCoverageLevel(patient.getPlan(), procedure)
        const cost = procedure.getCost() * coverageMultiplicator(coverageLevel)
        log.info(`getAppointmentCost ok | ${formatForLog({ patient, procedure, coverageLevel, cost })}`);
        return cost
    }

    isCancelable(appointment){
        const aid = appointment?.id ?? appointment?.getId?.();
        log.info(`isCancelable start appointmentId=${aid} state=${appointment.state}`);
        const validStatesForDelete = [APPOINTMENT_STATE_RESERVED, APPOINTMENT_STATE_CONFIRMED];
        if (!validStatesForDelete.includes(appointment.state)) {
            log.warn(`isCancelable rejected | ${formatForLog(appointment)}`);
            return Promise.reject(
                new ConflictException(`Cannot cancel appointment in ${appointment.state} state`)
            );
        }
        log.info(`isCancelable ok | ${formatForLog(appointment)}`);
        return Promise.resolve(appointment);
    }

    deleteAppointment(appointmentId) {
        log.info(`deleteAppointment start id=${appointmentId}`);
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => this.isCancelable(appointment))
            .then((appointment) => {
                appointment.state = APPOINTMENT_STATE_CANCELED;
                return this.appointmentRepository.updateAppointment(appointmentId,appointment);
            })
            .then((updated) => {
                log.info(`${Events.APPOINTMENT_CANCELLED} | ${formatForLog(updated)}`);
                return updated;
            });
    }


}

module.exports = AppointmentService
