class Procedure {
    constructor(id, code, name, minutesDuration, cost, imageUrl, description = '') {
        this.id = id;
        this.code = code;
        this.name = name;
        this.minutesDuration = minutesDuration;
        this.cost = cost;
        this.imageUrl = imageUrl;
        this.description = description;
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

    getImageUrl() {
        return this.imageUrl;
    }

    setImageUrl(imageUrl) {
        this.imageUrl = imageUrl;
    }

    getDescription() {
        return this.description;
    }

    setDescription(description) {
        this.description = description;
    }
}
module.exports = Procedure;