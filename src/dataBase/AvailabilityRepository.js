
class AvailabilityRepository {
        constructor() {
            this.availabilities = []
        }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    postAvailability(availability) {
            if(this.availabilityExist(availability)) {
                throw new Error("Availability already exist")
            } else{
                this.availabilities.push(availability)
            }
    }

    availabilityExist(availability) {
        return this.availabilities.some(ava => 
            ava.getWeekDay() === availability.getWeekDay() && this.overlap(ava, availability)
        )
    }
    
    overlap(a1, a2) {
        return a1.getStartDate() < a2.getEndDate() && a1.getEndDate() > a2.getStartDate();
    }
}
module.exports = AvailabilityRepository