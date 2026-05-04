const NotificationsService = require("../service/NotificationsService");
const { getNotificationsQuerySchema, patchNotificationSchema } = require("../utils/NotificationsSchema");
const formatZodErrors = require("../utils/zodFormatError");
const {BadRequestException} = require("../exception/HttpException");

class NotificationsController{
    constructor({notificationsService = NotificationsService.instance()} = {}) {
        this.notificationsService = notificationsService;
    }

    static instance(){
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(req, res, next) {
        const validatedNotificationQuery = getNotificationsQuerySchema.safeParse(req.query);

        if (validatedNotificationQuery.error) {
            const formattedErrors = formatZodErrors(validatedNotificationQuery.error.issues);
            return next(new BadRequestException("Validation failed", formattedErrors));
        }

        const state = validatedNotificationQuery.data;

        return this.notificationsService
            .getNotifications(state)
            .then(notifications => res.status(200).json(notifications))
            .catch(next);
    }

    patchNotification(req, res, next) {
        const validatedBody = patchNotificationSchema.safeParse(req.body);

        if (validatedBody.error) {
            const formattedErrors = formatZodErrors(validatedBody.error.issues);
            return next(new BadRequestException("Validation failed", formattedErrors));
        }

        const notificationId = req.params.notificationId;
        const changes = validatedBody.data;

        return this.notificationsService
            .patchNotification(notificationId, changes)
            .then(notification => res.status(200).json(notification))
            .catch(next);
    }
}