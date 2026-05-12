class Procedure {
    constructor(id, code, name, minutesDuration, cost) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.minutesDuration = minutesDuration;
        this.cost = cost;
    }

    getId() {
        return this.id;
    }

    getCode() {
        return this.code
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

    setName(name) {
        this.name = name;
    }

    setMinutesDuration(minutesDuration) {
        this.minutesDuration = minutesDuration;
    }

    setCost(cost) {
        this.cost = cost;
    }
}
module.exports = Procedure;