const { NotFoundException } = require("../exception/HttpException");
const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getNotifications(state) {
        try {
            const query = state ? { state } : {};
            const notificationsDocs = await NotificationsDAO.find(query).lean();

            return notificationsDocs.map(notificationsDocs => new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.senderId,
                notificationsDocs.recipientId,
                notificationsDocs.state
            ));
        } catch (error) {
            console.error("Error retrieving notifications from DB:", error.message);
            throw new Error("Could not retrieve notifications");
        }
    }

    async getById(id) {
        try {
            const notificationDoc = await NotificationsDAO.findById(id).lean();

            if (!notificationDoc) {
                throw new NotFoundException(`Notification doesn't exist with id ${id}`);
            }

            return new Notification(
                notificationDoc._id.toString(),
                notificationDoc.senderId,
                notificationDoc.recipientId,
                notificationDoc.state
            );
        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new Error(`Database error: ${error.message}`);
        }
    }

    async save(notification) {
        try {
            const newNotification = new NotificationsDAO({
                senderId: notification.getSenderId(),
                recipientId: notification.getRecipientId(),
                state: notification.getState()
            });

            const notificationsDocs = await newNotification.save();

            return new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.senderId,
                notificationsDocs.recipientId,
                notificationsDocs.state
            );
        } catch (error) {
            throw error;
        }
    }
}

module.exports = NotificationsRepository