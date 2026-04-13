
class Availability {
    constructor(weekDay, startDate, endDate) {
        this.weekDay = weekDay;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    getWeekDay() {
        return this.weekDay;
    }
    getStartDate() {
        return this.startDate;
    }
    getEndDate() {
        return this.endDate;
    }

}

module.exports = Availability;
