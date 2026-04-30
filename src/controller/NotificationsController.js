const NotificationsService = require("../service/NotificationsService");
const {getAppointmentsQuerySchema} = require("../utils/AppointmentsSchema");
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
        try{
            const validatedNotificationQuery = getNotificationsSchema.safeParse(req.query);

            if (validatedNotificationQuery.error) {
                const formattedErrors = formatZodErrors(validatedNotificationQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const {state} = validatedNotificationQuery.data;

            return this.notificationsService
                .getNotifications(state)
                .then(notifications => res.status(200).json(notifications))
                .catch(next);
        } catch(error){
            next(error);}
    }
}