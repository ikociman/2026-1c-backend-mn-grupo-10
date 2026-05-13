const NotificationsRepository = require("../dataBase/NotificationsRepository");
const PatientService = require("./PatientService");
const DoctorService = require("./DoctorService");
const Notification = require("../domain/Notification");
const { NotificationResponse } = require("../dto/NotificationsDto");
const { NOTIFICATIONS_UNREAD } = require("../domain/NotificationsState");
const { BadRequestException } = require("../exception/HttpException");

class NotificationsService {
    constructor({
                    notificationsRepository = NotificationsRepository.instance(),
                    patientService = PatientService.instance(),
                    doctorService = DoctorService.instance()
                } = {}) {
        this.notificationsRepository = notificationsRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getNotifications(receiverId, state) {
        const reminderMessage = `You have one appointment tomorrow ${new Date().toISOString().split('T')[0]}`;

        const exists = await this.notificationsRepository.hasNotificationWithMessage(receiverId, reminderMessage);

        if (!exists) {
            await this.createNotification(receiverId, reminderMessage);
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
