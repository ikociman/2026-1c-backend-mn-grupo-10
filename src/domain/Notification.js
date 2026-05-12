class Notification {
    constructor(id, recipientId, state) {
        this.id = id;
        this.recipientId = recipientId;
        this.state = state;
    }

    getId() {
        return this.id;
    }

    setId(id) {
        this.id = id;
    }

    getRecipientId() {
        return this.recipientId;
    }

    setRecipientId(recipientId) {
        this.recipientId = recipientId;
    }

    getState() {
        return this.state;
    }

    setState(state) {
        this.state = state;
    }
}

module.exports = Notification;

