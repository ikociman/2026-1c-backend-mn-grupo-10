const {BadRequestException, NotFoundException} = require("../exception/HttpException");
const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    updateNotification(notificationId, changes) {
        return Promise.resolve()
            .then(() => NotificationsDAO.findByIdAndUpdate(notificationId,
                {$set: { state: changes.state }},
                {returnDocument: 'after', runValidators: true}).lean())
            .then(updateNotificationsDoc => {
                if (!updateNotificationsDoc) {
                    return Promise.reject(new NotFoundException(`Notification doesn't exist with id ${notificationId}`));
                }
                return new Notification(
                    updateNotificationsDoc._id.toString(),
                    updateNotificationsDoc.receiverId,
                    updateNotificationsDoc.state,
                    updateNotificationsDoc.message,
                    updateNotificationsDoc.procedureName || null
                );
            })
            .catch(error => Promise.reject(new BadRequestException(`Update error: ${error.message}`)));
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                const newNotification = new NotificationsDAO({
                    receiverId: notification.getReceiverId(),
                    state: notification.getState(),
                    message: notification.getMessage(),
                    procedureName: notification.getProcedureName()
                });

                return newNotification.save();
            })
            .then(notificationsDocs => new Notification(
                notificationsDocs._id.toString(),
                notificationsDocs.receiverId,
                notificationsDocs.state,
                notificationsDocs.message,
                notificationsDocs.procedureName || null
            ))
            .catch(error => Promise.reject(error));
    }
}

module.exports = NotificationsRepository