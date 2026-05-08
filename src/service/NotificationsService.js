const NotificationsRepository = require("../dataBase/NotificationsRepository");
const Notification = require("../domain/Notification");

class NotificationsService{
    constructor({notificationsRepository = NotificationsRepository.instance()} = {}) {
        this.notificationsRepository = notificationsRepository;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    createNotifications(receiverId, notification) {
        receiverId.add(notification);
    }

}

module.exports = NotificationsService;