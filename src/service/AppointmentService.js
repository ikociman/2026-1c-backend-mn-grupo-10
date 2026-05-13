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
    APPOINTMENT_STATE_DONE,
    APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION
} = require("../domain/AppointmentState");
const {getDayOfWeek} = require("../domain/WeekDay");
const {coverageMultiplicator} = require("../domain/CoverageLevel");
const { AppointmentResponse, AppointmentAvailableResponse } = require("../dto/AppointmentDto");

const MS_PER_DAY = 86400000;

class AppointmentService {
    constructor({appointmentRepository = AppointmentRepository.instance(),
                    patientService = PatientService.instance(),
                    doctorService = DoctorService.instance(),
                    availabilityService = AvailabilityService.instance(),
                    headquarterService = HeadquarterService.instance(),
                    procedureService = ProcedureService.instance(),
                    notificationsService = null,
                    planService = PlanService.instance()} = {}) {
        this.appointmentRepository = appointmentRepository
        this.patientService = patientService
        this.doctorService = doctorService
        this.availabilityService = availabilityService
        this.headquarterService = headquarterService
        this.procedureService = procedureService
        this.planService = planService
        if(notificationsService) { // es porque se requieren entre si
            this.notificationsService = notificationsService;
        }
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getNotificationsService() {
        if(this.notificationsService)
            return this.notificationsService;
        
        const NotificationsService = require("./NotificationsService");
        this.notificationsService = NotificationsService.instance();
        return this.notificationsService;
    }

    notifyAsync(receiverId, message, procedureName) {
        Promise.resolve(this.getNotificationsService()
            .createNotification(receiverId, message, undefined, procedureName))
            .catch((error) => console.error(error));
    }

    getAppointment(appointmentId) {
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => AppointmentResponse.fromAppointment(appointment));
    }

    validateChangeAppointment(appointment, newDateHour) {
        if (!newDateHour) return Promise.resolve();

        return this.isCancelable(appointment)
            .then(() => this.validateAtLeastOneHourBefore(appointment))
            .then(() => Promise.all([
                this.doctorService.getDoctor(appointment.doctor.id),
                this.headquarterService.getHeadquarterByName(appointment.headquarter.name)
            ]))
            .then(([doctor, headquarter]) => {
                const timeSlot = {
                    start: new Date(newDateHour),
                    end: this.getEndHour(newDateHour, appointment.duration)
                };
                return this.isAvailable(doctor, headquarter, timeSlot);
            })
            .then(isValid => {
                if (!isValid) return Promise.reject(new ConflictException("Doctor is not available at the new time"));
            });
    }

    async patientConfirmChange(appointment, changes) {
        if (appointment.state !== APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION) {
            throw new BadRequestException("No pending change to confirm");
        }

        return this.appointmentRepository.updateAppointment(appointment.id, {
            state: APPOINTMENT_STATE_CONFIRMED,
            reason: changes.reason
        }).then((updatedAppointment) => AppointmentResponse.fromAppointment(updatedAppointment));
    }

    async defaultUpdate(appointment, changes) {
        await this.validateModificationsInUpdate(appointment, changes);
        await this.validateChangeAppointment(appointment, changes.dateHour);
        return this.appointmentRepository.updateAppointment(appointment.id, changes)
            .then((updatedAppointment) => AppointmentResponse.fromAppointment(updatedAppointment));
    }

    async doctorProposeReschedule(appointment, changes) {
        await this.validateChangeAppointment(appointment, changes.dateHour);
        await this.validateModificationsInUpdate(appointment, changes);

        const updatedAppointment = await this.appointmentRepository.updateAppointment(appointment.id, {
            ...changes,
            state: APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION
        });

        const message = `The doctor proposed rescheduling appointment ${updatedAppointment.id} 
        for ${updatedAppointment.procedure.name}. Please confirm or reject the change.`;
        this.notifyAsync(updatedAppointment.patient.userId, message, updatedAppointment.procedure.name);

        return AppointmentResponse.fromAppointment(updatedAppointment);
    }

    async updateAppointment(appointmentId, changes, userId) {
        const appointment = await this.appointmentRepository.getById(appointmentId);

        const isDoctor = userId === appointment.doctor.userId;
        const isPatient = userId === appointment.patient.userId;

        if (isDoctor && changes.dateHour) {
            return this.doctorProposeReschedule(appointment, changes);
        }
        if (isPatient && changes.state === APPOINTMENT_STATE_CONFIRMED) {
            return this.patientConfirmChange(appointment, changes);
        }

        const updated = await this.defaultUpdate(appointment, changes);
        if (changes?.state === APPOINTMENT_STATE_CONFIRMED) {
            const message = `The doctor confirmed the appointment with id ${updated.id} for ${updated.procedure.name} in the date ${new Date(updated.dateHour).toISOString()}`;
            this.notifyAsync(updated.patient.userId, message, updated.procedure.name);
        }

        return updated;
    }

    getAppointments(doctorId, patientId, startDate, endDate, state, proceduresCode) {
        return this.appointmentRepository.getAppointments(doctorId, patientId, startDate, endDate, state, proceduresCode)
            .then((appointments) => appointments.map((appointment) => AppointmentResponse.fromAppointment(appointment)));
    }

    async getTomorrowAppointments(patientId) {
        const now = new Date();
        const tomorrow = new Date(now.getTime() + MS_PER_DAY);
        const startDate = this.startOfUtcDay(tomorrow);
        const endDate = this.endOfUtcDay(tomorrow);

        const appointments = await this.getAppointments(null, patientId, startDate, endDate, APPOINTMENT_STATE_CONFIRMED);
        return appointments;
    }

    validateModificationsInUpdate(appointment, changes) {
        const appointmentDate = new Date(appointment.dateHour);

        if (appointment?.state === APPOINTMENT_STATE_DONE) {
            return Promise.reject(new BadRequestException('Cannot update an appointment already in DONE state'));
        }

        if (appointment?.state === APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION) {
            const onlyConfirmationAllowed = !changes.dateHour && !changes.state && !changes.patient;
            if (!onlyConfirmationAllowed) {
                return Promise.reject(new BadRequestException('Cannot modify appointment while awaiting patient confirmation'));
            }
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
        const procedure = await this.procedureService.getProcedure(request.procedureCode)
        await this.validateAppointment(doctor, headquarter, procedure, request)
        const cost = this.getAppointmentCost(patient, procedure)
        const appointment = new Appointment(null, doctor, patient, request.dateHour, procedure.durationMinutes,
            headquarter, procedure,  APPOINTMENT_STATE_RESERVED, [], cost)

        const savedAppointment = await this.appointmentRepository.save(appointment);

        // Notificar al médico que se reservó un turno (indicar paciente y servicio/práctica)
        const message = `Patient ${patient.name} reserved an appointment in ${procedure.name}`;
        this.notifyAsync(savedAppointment.doctor.userId, message, procedure.name);

        return AppointmentResponse.fromAppointment(savedAppointment);
    }

    async validateAppointment(doctor, headquarter, procedure, request) {
        if(!this.doctorService.doctorHasProcedure(doctor, procedure)){
            throw new BadRequestException("Doctor does not perform the requested procedure")
        }
        const start = new Date(request.dateHour);
        const end = this.getEndHour(request.dateHour, procedure.durationMinutes);
        const timeSlot = { start, end };
        if (!(await this.isAvailable(doctor, headquarter, timeSlot))) {
            throw new BadRequestException("Doctor is not available at the requested time and headquarter")
        }
    }

    async isValidAppointment(doctor, dateHour, minuteDuration, existingAppointments = null) {
        const blockingStates = [APPOINTMENT_STATE_RESERVED, APPOINTMENT_STATE_CONFIRMED];
        const appointments = existingAppointments != null
            ? existingAppointments
            : await this.getAppointments(doctor.id);
        const requestStart = new Date(dateHour);
        const requestEnd = this.getEndHour(dateHour, minuteDuration);

        const overlaps = (appointment) => {
            const existingStart = new Date(appointment.dateHour);
            const existingEnd = this.getEndHour(
                appointment.dateHour,
                appointment.duration);
            return existingStart < requestEnd && existingEnd > requestStart;
        };

        return !appointments
            .filter((a) => blockingStates.includes(a.state))
            .some(overlaps);
    }

    getEndHour(dateHour, minuteDuration){
        return  new Date(new Date(dateHour).getTime()
            + minuteDuration * 60000);
    }

    getAppointmentCost(patient, procedure){
        const coverageLevel = this.planService.getCoverageLevel(patient.plan, procedure)
        return procedure.cost * coverageMultiplicator(coverageLevel)
    }

    validateAtLeastOneHourBefore(appointment) {
        const now = new Date();
        const appointmentDate = new Date(appointment.dateHour);
        const diffMs = appointmentDate - now;
        const oneHourMs = 60 * 60 * 1000;
        if (diffMs < oneHourMs) {
            throw new ConflictException('Appointments can only be modified up to 1 hour before');
        }
        return Promise.resolve(appointment);
    }

    validateAtLeastOneHourBefore(appointment) {
        const now = new Date();
        const appointmentDate = new Date(appointment.dateHour);
        const diffMs = appointmentDate - now;
        const oneHourMs = 60 * 60 * 1000;
        if (diffMs < oneHourMs) {
            throw new ConflictException('Appointments can only be modified up to 1 hour before');
        }
        return Promise.resolve(appointment);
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

    async deleteAppointment(appointmentId, reason, userId = null) {
        const appointment = await this.appointmentRepository.getById(appointmentId);
        await this.isCancelable(appointment);
        await this.validateAtLeastOneHourBefore(appointment);

        appointment.state = APPOINTMENT_STATE_CANCELED;
        appointment.historicalState.push({
            state: APPOINTMENT_STATE_CANCELED,
            reason: reason,
            dateHour: new Date()
        });

        const updated = await this.appointmentRepository.updateAppointment(appointmentId, appointment);

        // Notificar a la contraparte si se conoce quién canceló
        if (userId) {
            let receiverId = null;
            let message = null;
            if (userId === appointment.patient?.userId) {
                // El paciente canceló -> notificar al médico
                receiverId = appointment.doctor?.userId;
                message = `The patient cancelled the appointment with id ${updated.id}`
            } else if (userId === appointment.doctor?.userId) {
                // El médico canceló -> notificar al paciente
                receiverId = appointment.patient?.userId;
                message = `The doctor cancelled the appointment with id ${updated.id}`;
            }

            if (receiverId) {
                this.notifyAsync(receiverId, message, updated.procedure.name);
            }
        }

        return AppointmentResponse.fromAppointment(updated);
    }
    async getAvailableAppointments(userId, proceduresCode, doctorId, headquarterId, date) {
        const patient = await this.patientService.getPatientByUserId(userId);
        const procedure = await this.procedureService.getProcedure(proceduresCode);
        let doctor = null
        if(doctorId){
            doctor = await this.doctorService.getDoctor(doctorId);
        }
        let headquarter = null
        if(headquarterId) {
            headquarter = await this.headquarterService.getHeadquarter(headquarterId);
        }
        const availableAppointments = await this.filterAvailableAppointments(patient,
            procedure,
            doctor,
            headquarter,
            date);

        availableAppointments.sort(
            (a, b) => new Date(a.dateHour).getTime() - new Date(b.dateHour).getTime()
        );


        return availableAppointments;

    }

    async filterAvailableAppointments(patient, procedure, doctor, headquarter, date) {
        const appointmentsCost = this.getAppointmentCost(patient, procedure);
        let doctors = doctor ? [doctor] : await this.doctorService.getDoctorsByProcedure(procedure.code)

        doctors = doctors.filter((d) => !headquarter || d.headquartersIds.some((hq) => hq === headquarter.id));
        
        const slots = this.buildTimeSlotsBetween(date, procedure.durationMinutes);
        const perDoctor = await Promise.all(doctors.map((d) =>
            this.getAllAvailableAppointmentsForDoctor(
                d, procedure, headquarter, patient, slots, appointmentsCost, date)));
        return perDoctor.flat();
    }


    startOfUtcDay(date) {
        const d = new Date(date);
        return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
    }

    endOfUtcDay(date) {
        const d = new Date(date);
        return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
    }

    appointmentFetchBoundsForAvailabilitySearch(date) {
        const dayStart = this.startOfUtcDay(date);
        const queryFrom = new Date(dayStart.getTime() - MS_PER_DAY);
        const queryTo = this.endOfUtcDay(date);
        return { queryFrom, queryTo };
    }

    buildTimeSlotsBetween(date, durationMinutes) {
        const durationMs = durationMinutes * 60000;
        const startMs = this.startOfUtcDay(date).getTime();
        const endMs = this.endOfUtcDay(date).getTime();
        const slots = [];
        for (let t = startMs; t + durationMs <= endMs; t += durationMs) {
            slots.push({ start: new Date(t), end: new Date(t + durationMs) });
        }
        return slots;
    }

    createAppointmentAvailable(patient, doctor, cost, procedure, dateHour, headquarter){
        return AppointmentAvailableResponse.fromAvailableAppointment(
            doctor,
            dateHour,
            procedure.durationMinutes,
            headquarter,
            procedure,
            cost
        )
    }

    async getAllAvailableAppointmentsForDoctor(
        doctor, procedure, headquarter, patient, slots, cost, date
    ) {
        const { queryFrom, queryTo } = this.appointmentFetchBoundsForAvailabilitySearch(date);
        const doctorAppointments = await this.getAppointments(
            doctor.id,
            null,
            queryFrom,
            queryTo
        );
        const results = await Promise.all(
            slots.map(async (slot) =>
                (await this.isAvailable(doctor, headquarter, slot, doctorAppointments))
                    ? this.createAppointmentAvailable(
                          patient,
                          doctor,
                          cost,
                          procedure,
                          slot.start,
                          headquarter
                      )
                    : null
            )
        );
        return results.filter((dto) => dto != null);
    }

    availabilitySlotFromRangeSlot(slot) {
        const start = new Date(slot.start);
        const end = new Date(slot.end);
        return {
            weekDay: getDayOfWeek(start),
            startTime: start.toISOString().substring(11, 16),
            endTime: end.toISOString().substring(11, 16),
        };
    }

    async isAvailable(doctor, headquarter, timeSlot, existingAppointments = null) {
        const availabilitySlot = this.availabilitySlotFromRangeSlot(timeSlot);
        const durationMinutes = (new Date(timeSlot.end) - new Date(timeSlot.start)) / 60000;
        return this.availabilityService.isAvailable(doctor, headquarter, availabilitySlot)
            && (await this.isValidAppointment(doctor, timeSlot.start, durationMinutes, existingAppointments));
    }
}

module.exports = AppointmentService
