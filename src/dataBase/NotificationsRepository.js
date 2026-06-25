const Notification = require("../domain/Notification");
const NotificationsDAO = require("./model/NotificationsDAO");
const { BadRequestException, NotFoundException } = require("../exception/HttpException");

class NotificationsRepository {
    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(receiverId, isUnread) {
        return Promise.resolve()
            .then(() => {
                const query = {
                    receiverId
                };

                if (isUnread !== undefined) {
                    query.isUnread = isUnread
                };

                return NotificationsDAO.find(query).lean()
                    .then(docs => docs.map(doc => new Notification(
                        doc._id.toString(),
                        doc.receiverId,
                        doc.isUnread,
                        doc.procedureName || null,
                        doc.type,
                        doc.title,
                        doc.description,
                        doc.time
                    )));
            })
            .catch(error => Promise.reject(error));
    }

    async updateNotifications(changes) {
        try {
            const result = await NotificationsDAO.updateMany(
                { _id: { $in: changes.ids } },
                { $set: { isUnread: changes.isUnread } },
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
                    isUnread: notification.getIsUnread(),
                    type: notification.getType(),
                    title: notification.getTitle(),
                    description: notification.getDescription(),
                    time: notification.getTime(),
                    procedureName: notification.getProcedureName()
                });

                return newNotification.save();
            })
            .then(doc => new Notification(
                doc._id.toString(),
                doc.receiverId,
                doc.isUnread,
                doc.procedureName || null,
                doc.type,
                doc.title,
                doc.description,
                doc.time
            ))
            .catch(error => Promise.reject(new BadRequestException(`Save error: ${error.message}`)));
    }

    hasNotificationWithMessage(receiverId, message) {
        return Promise.resolve()
            .then(() => NotificationsDAO.findOne({ receiverId, description }))
            .then(doc => doc !== null)
            .catch(error => Promise.reject(new BadRequestException(`Check error: ${error.message}`)));
    }
}


module.exports = NotificationsRepository