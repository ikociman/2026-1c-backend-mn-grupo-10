const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");
const {BadRequestException} = require("../exception/HttpException");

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
                        doc.appointmentId || null
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                const newNotification = new NotificationsDAO({
                    receiverId: notification.getReceiverId(),
                    state: notification.getState(),
                    message: notification.getMessage(),
                    appointmentId: notification.getAppointmentId(),
                    procedureName: notification.getProcedureName()
                });

                return newNotification.save();
            })
            .then(doc => new Notification(
                doc._id.toString(),
                doc.receiverId,
                doc.state,
                doc.message,
                doc.procedureName || null,
                doc.appointmentId || null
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