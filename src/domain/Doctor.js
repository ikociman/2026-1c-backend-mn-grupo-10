class Doctor {
    constructor(id, userId, registration, name, proceduresIds = [], headquartersIds = [], availabilities = []) {
        this.id = id;
        this.userId = userId;
        this.registration = registration;
        this.name = name;
        this.proceduresIds = proceduresIds;
        this.headquartersIds = headquartersIds;
        this.availabilities = availabilities;
    }

    getId() {
        return this.id;
    }

    getUserId() {
        return this.userId;
    }

    getRegistration() {
        return this.registration;
    }

    getName() {
        return this.name;
    }

    getProceduresIds() {
        return this.proceduresIds;
    }

    getHeadquartersIds() {
        return this.headquartersIds;
    }

    getAvailabilities() {
        return this.availabilities;
    }

    addAvailability(availability) {
        this.availabilities.push(availability);
    }
}

module.exports = Doctor
