const NotificationsService = require("../service/NotificationsService");
const {
    validateNotificationParamsSchemaUpdate,
    validateNotificationBodySchemaUpdate,
    getNotificationsQuerySchema
} = require("../utils/NotificationsSchema");
const formatZodErrors = require("../utils/zodFormatError");
const {ValidationException, BadRequestException} = require("../exception/HttpException");
const { NotificationResponse } = require("../dto/NotificationsDto");

class NotificationsController{
    constructor({notificationsService = NotificationsService.instance()} = {}) {
        this.notificationsService = notificationsService;
    }

    async getNotifications(req, res, next) {
        try {
            const userId = req.headers['x-user-id'];
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required"));
            }

            const validatedQuery = getNotificationsQuerySchema.safeParse(req.query);
            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const state = validatedQuery.data.state;

            const notifications = await this.notificationsService.getNotifications(userId, state);
            return res.status(200).json(notifications);
        } catch (error) {
            next(error);
        }
    }

    static instance(){
        this._instance ||= new this();
        return this._instance;
    }

    async patchNotification(req, res, next) {
        try {
            const validatedParams = validateNotificationParamsSchemaUpdate.safeParse(req.params);
            if (validatedParams.error) {
                const formattedErrors = formatZodErrors(validatedParams.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const validatedBody = validateNotificationBodySchemaUpdate.safeParse(req.body);
            if (validatedBody.error) {
                const formattedErrors = formatZodErrors(validatedBody.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const notificationId = validatedParams.data.notificationId;
            const changes = validatedBody.data;

            const updatedNotification = await this.notificationsService.updateNotification(notificationId, changes);
            return res.status(200).json(updatedNotification);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = NotificationsController;
