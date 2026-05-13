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

    /**
     * @swagger
     * /notifications:
     *   get:
     *     summary: Get notifications for the current user
     *     tags: [Notifications]
     *     parameters:
     *       - in: header
     *         name: x-user-id
     *         required: true
     *         schema:
     *           type: string
     *         description: User ID for authorization
     *       - in: query
     *         name: state
     *         required: false
     *         schema:
     *           type: string
     *           enum: [UNREAD, READ]
     *         description: Filter notifications by state
     *     responses:
     *       200:
     *         description: Notifications found
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/NotificationResponse'
     *       400:
     *         description: Validation error or missing user id
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     */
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

    /**
     * @swagger
     * /notifications/{notificationId}:
     *   patch:
     *     summary: Update a notification
     *     tags: [Notifications]
     *     parameters:
     *       - in: path
     *         name: notificationId
     *         required: true
     *         schema:
     *           type: string
     *         description: Notification unique identifier
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateNotificationRequest'
     *     responses:
     *       200:
     *         description: Notification updated
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/NotificationResponse'
     *       400:
     *         description: Validation error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       404:
     *         description: Notification not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */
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
