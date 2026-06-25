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
    constructor(id, receiverId, isUnread, procedureName,
                type, title, description, time) {
        this.id = id;
        this.receiverId = receiverId;
        this.isUnread = isUnread;
        this.procedureName = procedureName;
        this.type = type;
        this.title = title;
        this.description = description;
        this.time = time;
    }

    static fromNotification(notification) {
        return new NotificationResponse(
            notification.getId(),
            notification.getReceiverId(),
            notification.getIsUnread(),
            notification.getProcedureName(),
            notification.getType(),
            notification.getTitle(),
            notification.getDescription(),
            notification.getTime()
        );
    }
}

module.exports = {
    NotificationResponse
};
