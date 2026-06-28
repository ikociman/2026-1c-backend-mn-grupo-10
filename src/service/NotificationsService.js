const NotificationsRepository = require("../dataBase/NotificationsRepository");
const PatientService = require("./PatientService");
const Notification = require("../domain/Notification");
const { NotificationResponse } = require("../dto/NotificationsDto");
const { NOTIFICATIONS_UNREAD } = require("../domain/NotificationsState");
const { NotFoundException } = require("../exception/HttpException");
const AppointmentService = require("./AppointmentService");

class NotificationsService {
    constructor({
        notificationsRepository = NotificationsRepository.instance(),
        patientService = PatientService.instance(),
        appointmentService = AppointmentService.instance()
    } = {}) {
        this.notificationsRepository = notificationsRepository;
        this.patientService = patientService;
        this.appointmentService = appointmentService;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getNotifications(receiverId, state) {
        await this.notifyTomorrowAppointmentsForUser(receiverId);

        const notifications = await this.notificationsRepository.getNotifications(receiverId, state);
        return notifications.map(n => NotificationResponse.fromNotification(n));
    }

    createNotification(receiverId, message, procedureName, type = 'general') {
        const notification = new Notification(
            null,
            receiverId,
            NOTIFICATIONS_UNREAD,
            message,
            procedureName,
            type
        );

        return this.notificationsRepository.save(notification)
            .then(saved => NotificationResponse.fromNotification(saved));
    }

    async updateNotifications(changes) {
        // const updated = await this.notificationsRepository.updateNotifications(changes);
        // return NotificationResponse.fromNotification(updated);
        return await this.notificationsRepository.updateNotifications(changes);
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

    async hasAppointmentsTomorrow(receiverId) {
        try {
            const patient = await this.patientService.getPatientByUserId(receiverId);
            const appointmentsTomorrow = await this.appointmentService.getTomorrowAppointments(patient.id);
            return appointmentsTomorrow.length > 0;
        } catch (error) {
            if (error instanceof NotFoundException) {
                return false;
            }
            throw error;
        }
    }

    async notifyTomorrowAppointmentsForUser(userId) {
        const { tomorrowStart } = this.tomorrowDateBounds();
        const tomorrowDate = tomorrowStart.toISOString().split('T')[0];
        const reminderMessage = `You have appointments tomorrow ${tomorrowDate}`;

        if (await this.hasAppointmentsTomorrow(userId) && !(await this.notificationsRepository.hasNotificationWithMessage(userId, reminderMessage))) {
            await this.createNotification(userId, reminderMessage, null, 'appointment_reminder');
        }
    }
}

module.exports = NotificationsService;
