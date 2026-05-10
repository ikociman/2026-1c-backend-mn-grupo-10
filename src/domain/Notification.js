class Notification {
    constructor(receiverId, state, message, procedure) {
        this.receiverId = receiverId;
        this.state = state;
        this.message = message;
        this.procedure = procedure;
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

    getMessage() {
        return this.message;
    }

    setMessage(message) {
        this.message = message;
    }

}

module.exports = Notification;