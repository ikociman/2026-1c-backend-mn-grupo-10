class Headquarter {
    constructor(id, name, address) {
        this.id = id;
        this.name = name;
        this.address = address;
    }

    getId() {
        return this.id;
    }

    getName() {
        return this.name;
    }

    getAddress() {
        return this.address;
    }
}

module.exports = Headquarter;