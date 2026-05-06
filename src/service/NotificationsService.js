const NotificationsRepository = require("../dataBase/NotificationsRepository");

class NotificationsService{
    constructor({notificationsRepository = NotificationsRepository.instance()} = {}) {
        this.notificationsRepository = notificationsRepository;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getNotifications(state) {
        return this.notificationsRepository.getNotifications(state);
    }

    async updateNotification(notificationId, changes) {
        return this.notificationsRepository.updateNotification(notificationId, changes);
    }
}

module.exports = NotificationsService;
