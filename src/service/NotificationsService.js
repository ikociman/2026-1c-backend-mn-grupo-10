const NotificationsController = require('./controllers/NotificationsController')
const NotificationsRepository = require("./PlanService");

class NotificationsService{
    constructor({notificationsController = NotificationsController.instance(),
                notificationsRepository = NotificationsRepository.instance()} = {}) {
        this.notificationsController = notificationsController;
        this.notificationsRepository = notificationsRepository;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getNotifications(state) {
        return this.notificationsRepository.getNotifications(state);
    }
}