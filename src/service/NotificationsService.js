const NotificationsRepository = require("../dataBase/NotificationsRepository");
const PatientService = require("./PatientService");
const DoctorService = require("./DoctorService");
const AppointmentRepository = require("../dataBase/AppointmentRepository");
const Notification = require("../domain/Notification");
const { NOTIFICATIONS_UNREAD } = require("../domain/NotificationsState");
const { BadRequestException } = require("../exception/HttpException");
const { APPOINTMENT_STATE_RESERVED, APPOINTMENT_STATE_CONFIRMED } = require("../domain/AppointmentState");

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
