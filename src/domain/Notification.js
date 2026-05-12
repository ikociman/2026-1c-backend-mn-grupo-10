class Notification {
    constructor(id, senderId, receiverId, state) {
        this.id = id;
        this.receiverId = receiverId;
        this.state = state;
    }

    getId() {
        return this.id;
    }

    setId(id) {
        this.id = id;
    }

    getReceiverId() {
        return this.receiverId;
    }

    setReceiverId(receiverId) {
        this.receiverId = receiverId;
    }

    getState() {
        return this.state;
    }

    setState(state) {
        this.state = state;
    }
}

module.exports = Notification;

