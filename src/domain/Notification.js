class Notification {
    constructor(id,
                receiverId,
                state,
                message,
                procedureName) {
        this.id = id;
        this.receiverId = receiverId;
        this.state = state;
        this.message = message;
        this.procedureName = procedureName;
    }

    getProcedureName(){
        return this.procedureName;
    }
    setProcedureName(procedureName){
        this.procedureName = procedureName;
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
