class Speciality {
    constructor(id, name, minutesDuration, cost) {
        this.id = id;
        this.name = name;
        this.minutesDuration = minutesDuration;
        this.cost = cost;
    }

    getId() {
        return this.id;
    }

    getName() {
        return this.name;
    }

    getMinutesDuration() {
        return this.minutesDuration;
    }

    getCost() {
        return this.cost;
    }
}
module.exports = Speciality;