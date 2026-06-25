class Notification {
    constructor(id,
                receiverId,
                isUnread,
                procedureName,
                type,
                title,
                description,
                time
                ) {
        this.id = id;
        this.receiverId = receiverId;
        this.procedureName = procedureName;
        this.isUnread = isUnread;
        this.type = type;
        this.title = title;
        this.description = description;
        this.time = time;
    }

    getProcedureName(){return this.procedureName;}
    setProcedureName(procedureName){this.procedureName = procedureName;}

    getId(){return this.id;}
    setId(id){this.id = id;}

    getReceiverId() {return this.receiverId;}
    setReceiverId(receiverId) {this.receiverId = receiverId;}

    getIsUnread() {return this.state;}
    setIsUnread(state) {this.state = state;}

    getType() {return this.type;}
    setType(value) {this.type = value;}

    getTitle() {return this.title;}
    setTitle(value) {this.title = value;}

    getDescription() {return this.description;}
    setDescription(value) {this.description = value;}

    getTime() {return this.time;}
    setTime(value) {this.time = value;}
}

module.exports = Notification;
