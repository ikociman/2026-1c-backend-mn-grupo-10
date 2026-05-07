const { NotFoundException, BadRequestException } = require("../exception/HttpException");
const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(receiverId, state) {
        return Promise.resolve()
            .then(() => {
                const query = {};
                if (receiverId) query.receiverId = receiverId;
                if (state) query.state = state;

                return NotificationsDAO.find(query).lean()
                    .then(docs => docs.map(doc => new Notification(
                        doc._id.toString(),
                        doc.senderId,
                        doc.receiverId,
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
                    recipientId: notification.getReceiverId(),
                    state: notification.getState()
                });

                return newNotification.save();
            })
            .then(notificationsDocs => new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.senderId,
                notificationsDocs.receiverId,
                notificationsDocs.state
            ))
            .catch(error => Promise.reject(error));
    }
}

module.exports = NotificationsRepository
