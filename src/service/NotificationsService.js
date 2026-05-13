const NotificationsRepository = require("../dataBase/NotificationsRepository");
const AppointmentRepository = require("../dataBase/AppointmentRepository");
const PatientService = require("./PatientService");
const DoctorService = require("./DoctorService");
const Notification = require("../domain/Notification");
const { NotificationResponse } = require("../dto/NotificationsDto");
const { NOTIFICATIONS_UNREAD } = require("../domain/NotificationsState");
const {
    APPOINTMENT_STATE_RESERVED,
    APPOINTMENT_STATE_CONFIRMED,
    APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION
} = require("../domain/AppointmentState");

class NotificationsService {
    constructor({
                    notificationsRepository = NotificationsRepository.instance(),
                    appointmentRepository = AppointmentRepository.instance(),
                    patientService = PatientService.instance(),
                    doctorService = DoctorService.instance()
                } = {}) {
        this.notificationsRepository = notificationsRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    tomorrowDateBounds() {
        const now = new Date();
        const tomorrowStart = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 1,
            0,
            0,
            0,
            0
        ));
        const tomorrowEnd = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            now.getUTCDate() + 1,
            23,
            59,
            59,
            999
        ));
        return { tomorrowStart, tomorrowEnd };
    }

    hasBlockingStateTomorrow(appointments) {
        const appointmentStatesToNotify = [
            APPOINTMENT_STATE_RESERVED,
            APPOINTMENT_STATE_CONFIRMED,
            APPOINTMENT_STATE_AWAITING_PATIENT_CONFIRMATION
        ];
        return appointments.some((appointment) => appointmentStatesToNotify.includes(appointment.state));
    }

    async shouldCreateTomorrowReminder(receiverId) {
        const { tomorrowStart, tomorrowEnd } = this.tomorrowDateBounds();
        const appointmentsByReceiver = [];

        try {
            const patient = await this.patientService.getPatientByUserId(receiverId);
            const patientAppointments = await this.appointmentRepository.getAppointments(
                null,
                patient.id,
                tomorrowStart,
                tomorrowEnd
            );
            appointmentsByReceiver.push(...patientAppointments);
        } catch (error) {}

        try {
            const doctor = await this.doctorService.getDoctorByUserId(receiverId);
            const doctorAppointments = await this.appointmentRepository.getAppointments(
                doctor.id,
                null,
                tomorrowStart,
                tomorrowEnd
            );
            appointmentsByReceiver.push(...doctorAppointments);
        } catch (error) {}

        return this.hasBlockingStateTomorrow(appointmentsByReceiver);
    }

    async getNotifications(receiverId, state) {
        const tomorrowDate = this.tomorrowDateBounds().tomorrowStart.toISOString().split('T')[0];
        const reminderMessage = `You have appointments tomorrow ${tomorrowDate}`;
        const shouldCreateReminder = await this.shouldCreateTomorrowReminder(receiverId);

        if (shouldCreateReminder) {
            const exists = await this.notificationsRepository.hasNotificationWithMessage(receiverId, reminderMessage);

            if (!exists) {
                this.createNotification(receiverId, reminderMessage).catch(() => {});
            }
        }

        const notifications = await this.notificationsRepository.getNotifications(receiverId, state);
        return notifications.map(n => NotificationResponse.fromNotification(n));
    }

    createNotification(receiverId, message, state = NOTIFICATIONS_UNREAD, procedureName) {
        const notification = new Notification(
            null,
            receiverId,
            state,
            message,
            procedureName
        );

        return this.notificationsRepository.save(notification)
            .then(saved => NotificationResponse.fromNotification(saved));
    }

    async updateNotification(notificationId, changes) {
        const updated = await this.notificationsRepository.updateNotification(notificationId, changes);
        return NotificationResponse.fromNotification(updated);
    }
}

module.exports = NotificationsService;
