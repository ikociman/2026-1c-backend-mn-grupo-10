const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");
const { BadRequestException, NotFoundException } = require("../exception/HttpException");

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
                        doc.procedureName || null
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    async updateNotifications(changes) {
        try {
            const result = await NotificationsDAO.updateMany(
                { _id: { $in: changes.ids } },
                { $set: { state: changes.state } },
                { runValidators: true }
            );

            if (result.matchedCount === 0) {
                throw new NotFoundException(`No notifications exist with the provided ids`);
            }

            // updateMany no devuelve los documentos actualizados (no existe returnDocument: 'after' acá).
            return {
                success: true,
                updatedCount: result.modifiedCount
            };

        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException(`Update error: ${error.message}`);
        }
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
            .then(doc => new Notification(
                doc._id.toString(),
                doc.receiverId,
                doc.state,
                doc.message,
                doc.procedureName || null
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