/**
 * @swagger
 * components:
 *   schemas:
 *     GetNotificationsQuery:
 *       type: object
 *       properties:
 *         state:
 *           type: string
 *           enum: [UNREAD, READ]
 *     GetNotificationsParams:
 *       type: object
 *       properties:
 *         userId:
 *           type: string
 *     UpdateNotificationRequest:
 *       type: object
 *       required:
 *         - state
 *       properties:
 *         state:
 *           type: string
 *           enum: [UNREAD, READ]
 *     NotificationResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         receiverId:
 *           type: string
 *         state:
 *           type: string
 *         message:
 *           type: string
 *         procedureName:
 *           type: string
 */

class NotificationResponse {
    constructor(id, receiverId, state, message, procedureName) {
        this.id = id;
        this.receiverId = receiverId;
        this.state = state;
        this.message = message;
        this.procedureName = procedureName;
    }

    static fromNotification(notification) {
        return new NotificationResponse(
            notification.getId(),
            notification.getReceiverId(),
            notification.getState(),
            notification.getMessage(),
            notification.getProcedureName()
        );
    }
}

module.exports = {
    NotificationResponse
};
