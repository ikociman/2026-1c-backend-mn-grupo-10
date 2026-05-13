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
                const query = { receiverId };
                if (state) query.state = state; // Valido que si no me llega un state, no se consulte como null.

                return NotificationsDAO.find(query).lean()
                    .then(docs => docs.map(doc => new Notification(
                        doc._id.toString(),
                        doc.receiverId,
                        doc.state,
                        doc.message
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                const newNotification = new NotificationsDAO({
                    recipientId: notification.getReceiverId(),
                    state: notification.getState(),
                    message: notification.getMessage()
                });

                return newNotification.save();
            })
            .then(notificationsDocs => new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.receiverId,
                notificationsDocs.state,
                notificationsDocs.message
            ))
            .catch(error => Promise.reject(error));
    }
}

module.exports = NotificationsRepository
