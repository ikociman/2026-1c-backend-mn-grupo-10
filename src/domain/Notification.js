class Notification {
    constructor(id, senderId, recipientId, state) {
        this.id = id;
        this.senderId = senderId;
        this.recipientId = recipientId;
        this.state = state;
    }

    getId() {
        return this.id;
    }

    setId(id) {
        this.id = id;
    }

    getSenderId() {
        return this.senderId;
    }

    setSenderId(senderId) {
        this.senderId = senderId;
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

