const NotificationsService = require("../service/NotificationsService");
const {
    validateNotificationBodySchemaUpdate,
    getNotificationsQuerySchema
} = require("../utils/NotificationsSchema");
const formatZodErrors = require("../utils/zodFormatError");
const { BadRequestException } = require("../exception/HttpException");
const { NotificationResponse } = require("../dto/NotificationsDto");

class NotificationsController {
    constructor({ notificationsService = NotificationsService.instance() } = {}) {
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
            const userId = req.user.userId;
            /*
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required"));
            }*/


            const validatedQuery = getNotificationsQuerySchema.safeParse(req.query);
            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const isUnread = validatedQuery.data.isUnread;

            const notifications = await this.notificationsService.getNotifications(userId, isUnread);
            return res.status(200).json(notifications);
        } catch (error) {
            next(error);
        }
    }

    static instance() {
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
    async patchNotifications(req, res, next) {
        try {

            /*
            const validatedParams = validateNotificationParamsSchemaUpdate.safeParse(req.body);
            if (validatedParams.error) {
                const formattedErrors = formatZodErrors(validatedParams.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }
                */

            const validatedBody = validateNotificationBodySchemaUpdate.safeParse(req.body);
            if (validatedBody.error) {
                const formattedErrors = formatZodErrors(validatedBody.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            // const notificationIds = validatedParams.data.notificationIds;
            const changes = validatedBody.data;
            const updatedNotifications = await this.notificationsService.updateNotifications(changes);

            return res.status(200).json(updatedNotifications);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = NotificationsController;
