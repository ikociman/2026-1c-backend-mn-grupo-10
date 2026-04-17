
class Availability {
    constructor(weekDay, startTime, endTime, headquarter) {
        this.weekDay = weekDay;
        this.startTime = startTime;
        this.endTime = endTime;
        this.headquarter = headquarter;
    }

    getWeekDay() {
        return this.weekDay;
    }
    getStartTime() {
        return this.startTime;
    }
    getEndTime() {
        return this.endTime;
    }

    getHeadquarter() {
        return this.headquarter;
    }

}

module.exports = Availability;
