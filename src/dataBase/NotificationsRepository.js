const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");
const {BadRequestException} = require("../exception/HttpException");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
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
                doc.appointmentId || null,


            ))
            .catch(error => Promise.reject(new BadRequestException(`Save error: ${error.message}`)));
    }
}

module.exports = NotificationsRepository