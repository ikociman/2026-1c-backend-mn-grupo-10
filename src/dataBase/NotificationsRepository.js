const { NotFoundException } = require("../exception/HttpException");

class NotificationsRepository {
    constructor() {
        this.notifications = [];
        this.nextId = 1;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    save(notification) {
        return Promise.resolve()
            .then(() => {
                if (!notification.id) {
                    notification.id = this.nextId.toString();
                    this.nextId = this.nextId + 1;
                }

                this.notifications.push(notification);
                return notification;
            });
    }

    getNotifications(state) {
        return Promise.resolve()
            .then(() => this.notifications.filter(notification => !state || notification.state === state));
    }

    getById(id) {
        return Promise.resolve()
            .then(() => {
                const notification = this.notifications.find(notification => notification.id == id);
                if (!notification) {
                    return Promise.reject(new NotFoundException(`Notification doesn't exist with id ${id}`));
                }

                return notification;
            });
    }

    updateNotification(notificationId, changes) {
        return this.getById(notificationId)
            .then(notification => {
                Object.assign(notification, changes);
                return notification;
            });
    }
}

module.exports = NotificationsRepository