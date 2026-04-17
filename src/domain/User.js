class User {
    constructor(id, userName, password) {
        this.id = id;
        this.userName = userName;
        this.password = password;
    }
    
    getId() {
        return this.id;
    }

    getUserName() {
        return this.userName;
    }

    getPassword() {
        return this.password;
    }
}

module.exports = User