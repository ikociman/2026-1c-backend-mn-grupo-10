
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

    setStartTime(newValue) {
      this.startTime = newValue;
    }

    setEndTime(newValue) {
      this.endTime = newValue;
    }

    getHeadquarter() {
      return this.headquarter;
    }

    getHeadquarterId() {
        const h = this.headquarter;
        if (typeof h === 'string') {
            return h;
        }
        return h?.getId?.();
    }

    setHeadquarter(headquarter) {
      this.headquarter = headquarter;
    }
}

module.exports = Availability;
