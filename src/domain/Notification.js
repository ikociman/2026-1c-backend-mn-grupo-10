class Notification {
    constructor(id,
                receiverId,
                state,
                message) {
        this.id = id;
        this.receiverId = receiverId;
        this.state = state;
        this.message = message;
    }

    getId(){
        return this.id;
    }
    setId(id){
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

    getMessage() {
        return this.message;
    }

    setMessage(message) {
        this.message = message;
    }

}

module.exports = Notification;