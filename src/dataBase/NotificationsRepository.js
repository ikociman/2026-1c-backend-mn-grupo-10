const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");
const {BadRequestException, NotFoundException, HttpException} = require("../exception/HttpException");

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
                        doc.message,
                        doc.procedureName || null,
                        doc.type || 'general',
                        doc.createdAt || null
                    )));
            })
            .catch(error => Promise.reject(error));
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
                    updateNotificationsDoc.procedureName || null,
                    updateNotificationsDoc.type || 'general',
                    updateNotificationsDoc.createdAt || null
                );
            })
            .catch(error => {
                if (error instanceof HttpException) return Promise.reject(error);
                return Promise.reject(new BadRequestException(`Update error: ${error.message}`));
            });
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                const newNotification = new NotificationsDAO({
                    receiverId: notification.getReceiverId(),
                    state: notification.getState(),
                    message: notification.getMessage(),
                    procedureName: notification.getProcedureName(),
                    type: notification.getType()
                });

                return newNotification.save();
            })
            .then(doc => new Notification(
                doc._id.toString(),
                doc.receiverId,
                doc.state,
                doc.message,
                doc.procedureName || null,
                doc.type || 'general',
                doc.createdAt || null
            ))
            .catch(error => Promise.reject(new BadRequestException(`Save error: ${error.message}`)));
    }

    hasNotificationWithMessage(receiverId, message) {
        return Promise.resolve()
            .then(() => NotificationsDAO.findOne({ receiverId, message }))
            .then(doc => doc !== null)
            .catch(error => Promise.reject(new BadRequestException(`Check error: ${error.message}`)));
    }
}


module.exports = NotificationsRepository