class Doctor {
    constructor(id, user, registration, name, specialities = [], 
                practices = [], headquarters = [], availabilities = []) {
        this.id = id
        this.user = user
        this.registration = registration
        this.name = name
        this.specialities = specialities
        this.practices = practices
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

    getSpecialities() {
        return this.specialities;
    }

    getPractices() {
        return this.practices;
    }

    getHeadquarters() {
        return this.headquarters;
    }

    getAvailabilities() {
        return this.availabilities;
    }

    addAvailability(availability) {
        this.availabilities.push(availability)
    }
}

module.exports = Doctor

