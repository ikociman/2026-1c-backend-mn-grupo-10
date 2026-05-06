const { NotFoundException, BadRequestException } = require("../exception/HttpException");
const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(state) {
        return Promise.resolve()
            .then(() => {
                const query = state ? { state } : {};
                return NotificationsDAO.find(query).lean()
                    .then(notificationsDocs => notificationsDocs.map(doc => new Notification(
                        doc._id.toString(),
                        doc.senderId,
                        doc.recipientId,
                        doc.state
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    updateNotification(notificationId, changes) {
        return Promise.resolve()
            .then(() => NotificationsDAO.findByIdAndUpdate(
                notificationId,
                { $set: { state: changes.state } },
                { new: true, runValidators: true }
            ).lean())
            .then(updateNotificationsDoc => {
                if (!updateNotificationsDoc) {
                    return Promise.reject(new NotFoundException(`Notification doesn't exist with id ${notificationId}`));
                }

                return new Notification(
                    updateNotificationsDoc._id.toString(),
                    updateNotificationsDoc.senderId,
                    updateNotificationsDoc.recipientId,
                    updateNotificationsDoc.state
                );
            })
            .catch(error => Promise.reject(new BadRequestException(`Update error: ${error.message}`)));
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