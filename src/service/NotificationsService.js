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

    async getNotifications(receiverId, state, message) {
        return Promise.resolve().then(() => {
            const REMINDER_MESSAGE = `You have one appointment tomorrow ${new Date().toISOString().split('T')[0]}`;
            return this.notificationsRepository.hasNotificationWithMessage(receiverId, REMINDER_MESSAGE).
                then(exists => {
                    if (!exists) {
                        return this.createNotification(receiverId, REMINDER_MESSAGE)
                            .then(() => this.notificationsRepository.getNotifications(receiverId, state))
                    }
                    return this.notificationsRepository.getNotifications(receiverId, state)
            })
        })
        return this.notificationsRepository.getNotifications(receiverId, state);
    }

    createNotification(receiverId,
                       message,
                       state = NOTIFICATIONS_UNREAD) {
        return Promise.resolve()
            .then(() => {
                // Validar que el receiver existe (puede ser patient o doctor)
                return this.patientService.getPatient(receiverId)
                    .catch(() => this.doctorService.getDoctor(receiverId));
            })
            .then(user => {
                if (!user) {
                    return Promise.reject(
                        new BadRequestException(`User with id ${receiverId} not found`)
                    );
                }

                // Crear notificación con datos válidos
                const notification = new Notification(
                    null,
                    receiverId,
                    state,
                    message
                );

                return this.notificationsRepository.save(notification);
            });
    }
}

module.exports = NotificationsService;
