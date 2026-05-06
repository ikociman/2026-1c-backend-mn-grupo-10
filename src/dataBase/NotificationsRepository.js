const { NotFoundException, BadRequestException } = require("../exception/HttpException");
const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(recipientId, state) {
        return Promise.resolve()
            .then(() => {
                const query = {};
                if (recipientId) query.recipientId = recipientId;
                if (state) query.state = state;

                return NotificationsDAO.find(query).lean()
                    .then(docs => docs.map(doc => new Notification(
                        doc._id.toString(),
                        doc.senderId,
                        doc.recipientId,
                        doc.state
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                const newNotification = new NotificationsDAO({
                    senderId: notification.getSenderId(),
                    recipientId: notification.getRecipientId(),
                    state: notification.getState()
                });

                return newNotification.save();
            })
            .then(notificationsDocs => new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.senderId,
                notificationsDocs.recipientId,
                notificationsDocs.state
            ))
            .catch(error => Promise.reject(error));
    }
}

module.exports = NotificationsRepository
