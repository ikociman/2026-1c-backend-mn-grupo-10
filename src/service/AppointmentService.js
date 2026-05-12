const AppointmentRepository = require('../dataBase/AppointmentRepository');
const PatientService = require('../service/PatientService')
const DoctorService = require('../service/DoctorService')
const AvailabilityService = require('../service/AvailabilityService')
const HeadquarterService = require('../service/HeadquarterService')
const ProcedureService = require('../service/ProcedureService')
const PlanService = require('../service/PlanService')
const {BadRequestException, ConflictException} = require("../exception/HttpException");
const Appointment = require("../domain/Appointment");
const NotificationsService = require("../service/NotificationsService");
const {
    APPOINTMENT_STATE_RESERVED,
    APPOINTMENT_STATE_CONFIRMED,
    APPOINTMENT_STATE_CANCELED,
    APPOINTMENT_STATE_DONE
} = require("../domain/AppointmentState");
const {getDayOfWeek} = require("../domain/WeekDay");
const {coverageMultiplicator} = require("../domain/CoverageLevel");

class AppointmentService {
    constructor({appointmentRepository = AppointmentRepository.instance(),
                    patientService = PatientService.instance(),
                    doctorService = DoctorService.instance(),
                    availabilityService = AvailabilityService.instance(),
                    headquarterService = HeadquarterService.instance(),
                    procedureService = ProcedureService.instance(),
                    notificationsService = NotificationsService.instance(),
                    planService = PlanService.instance()} = {}) {
        this.appointmentRepository = appointmentRepository
        this.patientService = patientService
        this.doctorService = doctorService
        this.availabilityService = availabilityService
        this.headquarterService = headquarterService
        this.procedureService = procedureService
        this.planService = planService
        this.notificationsService = notificationsService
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
                .then(() => this.appointmentRepository.updateAppointment(appointmentId, changes))
                .then(updatedAppointment => {
                    // Notificar al paciente cuando se confirma el turno por parte del médico.
                    if (changes.state === APPOINTMENT_STATE_CONFIRMED) {
                        const message = `Your appointment is confirmed.`;
                        return this.notificationsService.createNotification(
                            updatedAppointment.patientId,
                            message
                        ).then(() => updatedAppointment);
                    }
                    return updatedAppointment;
                })
            );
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
            .then(savedAppointment => {

                // Notificar al médico cuando se reserva un turno por parte del paciente indicando sus datos y procedimiento.
                const procedureName = procedure.name;
                const patientName = patient.name;
                const message = `New appointment from ${patientName} for ${procedureName}`;

                const doctorId = doctor.getId ? doctor.getId() : doctor.id;
                const appointmentId = savedAppointment.getId ? savedAppointment.getId() : savedAppointment.id;

                return this.notificationsService.createNotification(
                    doctorId,
                    message,
                    undefined,
                    appointmentId,
                    procedureName
                    ).then(() => savedAppointment);
            });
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
        if(!this.availabilityService.isAvailable(doctor, headquarter, timeSlot)
            || await this.invalidAppointment(doctor,request,procedure)){
            throw new BadRequestException("Doctor is not available at the requested time and headquarter")
        }
    }

    async invalidAppointment(doctor,request, procedure){
        const appointments = await this.getAppointments(doctor.getId());
        return appointments.some(appointment => {
            const existingStart = new Date(appointment.getDateHour());
            const existingEnd = this.getEndHour(appointment.getDateHour(), appointment.getProcedure());
            const requestStart = new Date(request.dateHour);
            const requestEnd = this.getEndHour(request.dateHour, procedure);

            return existingStart <= requestEnd && existingEnd >= requestStart;
        })
    }


    getEndHour(dateHour, procedure){
        return  new Date(new Date(dateHour).getTime()
            + procedure.getMinutesDuration() * 60000);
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

    deleteAppointment(appointmentId, userId) {
        return this.appointmentRepository.getById(appointmentId)
            .then((appointment) => this.isCancelable(appointment))
            .then((appointment) => {

                const doctorId = appointment.getDoctor ?
                    (appointment.getDoctor().getId ? appointment.getDoctor().getId() : appointment.getDoctor().id) :
                    (appointment.doctorId || appointment.doctor?.id);

                const patientId = appointment.getPatient ?
                    (appointment.getPatient().getId ? appointment.getPatient().getId() : appointment.getPatient().id) :
                    (appointment.patientId || appointment.patient?.id);

                if (userId !== doctorId && userId !== patientId) {
                    return Promise.reject(
                        new BadRequestException('Only the doctor or the patient of the appointment can cancel it')
                    );
                }
                const isDoctor = userId === doctorId;
                const isPatient = userId === patientId;

                if (!isDoctor && !isPatient) {
                    return Promise.reject(
                        new BadRequestException('Only the doctor or the patient of the appointment can cancel it')
                    );
                }

                const receiverId = isDoctor ? patientId : doctorId;
                const userType = isDoctor ? 'doctor' : 'patient';

                const changes = { state: APPOINTMENT_STATE_CANCELED };

                return this.appointmentRepository.updateAppointment(appointmentId, changes)
                    .then(canceledAppointment => {
                        const message = `The ${userType} has cancelled your appointment.`;

                        return this.notificationsService.createNotification(
                            receiverId,
                            message,
                            undefined,
                            undefined,
                            undefined
                        ).then(() => canceledAppointment);
                    });
            });
    }
}

module.exports = AppointmentService
