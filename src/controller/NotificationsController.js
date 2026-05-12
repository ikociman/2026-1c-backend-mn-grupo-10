const NotificationsService = require("../service/NotificationsService");
const { getNotificationsQuerySchema, getNotificationsParamsSchema } = require("../utils/NotificationsSchema");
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
            const validatedParams = getNotificationsParamsSchema.safeParse(req.params);
            if (validatedParams.error) {
                const formattedErrors = formatZodErrors(validatedParams.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const validatedQuery = getNotificationsQuerySchema.safeParse(req.query);
            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new ValidationException("Validation failed", formattedErrors));
            }

            const receiverId = validatedParams.data.userId;
            const state = validatedQuery.data.state;

            const notifications = await this.notificationsService.getNotifications(receiverId, state);
            return res.status(200).json(notifications);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = NotificationsController;
