class Doctor {
    constructor(id, user, registration, name, procedures = []
                , headquarters = [], availabilities = []) {
        this.id = id
        this.user = user
        this.registration = registration
        this.name = name
        this.procedures = procedures
        this.headquarters = headquarters
        this.availabilities = availabilities
    }

    getId() {
        return this.id;
    }

    getUser() {
        return this.user;
    }

    getRegistration() {
        return this.registration;
    }

    getName() {
        return this.name;
    }

    getProcedures() {
        return this.procedures;
    }

    getHeadquarters() {
        return this.headquarters;
    }

    getAvailabilities() {
        return this.availabilities;
    }

    addAvailability(availability) {
        this.availabilities.push(availability);
    }
}

module.exports = Doctor
