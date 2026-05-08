class Notification {
    constructor(senderId, receiverId, state, message, procedure) {
        this.senderId = senderId;
        this.receiverId = receiverId;
        this.state = state;
        this.message = message;
        this.procedure = procedure;
    }

    getSenderId() {
        return this.senderId;
    }

    setSenderId(senderId) {
        this.senderId = senderId;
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