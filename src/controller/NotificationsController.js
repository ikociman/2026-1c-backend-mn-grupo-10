const NotificationsService = require("../service/NotificationsService");
const { getNotificationsQuerySchema, patchNotificationSchema } = require("../utils/NotificationsSchema");
const formatZodErrors = require("../utils/zodFormatError");
const {BadRequestException, ValidationException} = require("../exception/HttpException");

class NotificationsController{
    constructor({notificationsService = NotificationsService.instance()} = {}) {
        this.notificationsService = notificationsService;
    }

    static instance(){
        this._instance ||= new this();
        return this._instance;
    }

    async getNotifications(req, res, next) {
        try {
            const validatedNotificationQuery = getNotificationsQuerySchema.safeParse(req.query);

            if (validatedNotificationQuery.error) {
                const formattedErrors = formatZodErrors(validatedNotificationQuery.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const state = validatedNotificationQuery.data.state;

            const notifications = await this.notificationsService.getNotifications(state);
            return res.status(200).json(notifications);
        } catch (error) {
            next(error);
        }
    }

    async patchNotification(req, res, next) {
        try {
            const validatedNotificationBody = patchNotificationSchema.safeParse(req.body);

            if (validatedNotificationBody.error) {
                const formattedErrors = formatZodErrors(validatedNotificationBody.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const notificationId = req.params.notificationId;
            const changes = validatedNotificationBody.data;

            const updatedNotification = await this.notificationsService.updateNotification(notificationId, changes);
            return res.status(200).json(updatedNotification);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = NotificationsController;
