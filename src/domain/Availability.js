
class Availability {
    constructor(weekDay, startTime, endTime, headquarterId) {
        this.weekDay = weekDay;
        this.startTime = startTime;
        this.endTime = endTime;
        this.headquarterId = headquarterId;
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

    setStartTime(newValue) {
      this.startTime = newValue;
    }

    setEndTime(newValue) {
      this.endTime = newValue;
    }

    getHeadquarterId() {
      return this.headquarterId;
    }

    setHeadquarterId(headquarterId) {
      this.headquarterId = headquarterId;
    }
}

module.exports = Availability;
