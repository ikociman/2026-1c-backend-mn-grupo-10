const NotificationsService = require("../service/NotificationsService");
const { getNotificationsQuerySchema } = require("../utils/NotificationsSchema");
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
            const receiverId = req.params.receiverId;

            if (!receiverId) {
                return next(new ValidationException('Missing user id in path'));
            }

            const notifications = await this.notificationsService.getNotifications(receiverId, state);
            return res.status(200).json(notifications);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = NotificationsController;
