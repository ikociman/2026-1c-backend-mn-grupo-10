const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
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