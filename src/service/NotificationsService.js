const NotificationsRepository = require("../dataBase/NotificationsRepository");
const PatientService = require("./PatientService");
const DoctorService = require("./DoctorService");
const Notification = require("../domain/Notification");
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

        return this.notificationsRepository.getNotifications(receiverId, state);
    }

    createNotification(receiverId, message, state = NOTIFICATIONS_UNREAD, procedureName) {
        const notification = new Notification(
            null,
            receiverId,
            state,
            message,
            procedureName
        );

        return this.notificationsRepository.save(notification);
    }

    async updateNotification(notificationId, changes) {
        return this.notificationsRepository.updateNotification(notificationId, changes);
    }
}

module.exports = NotificationsService;
