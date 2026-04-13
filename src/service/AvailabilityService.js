const AvailabilityRepository = require('../dataBase/AvailabilityRepository');

class AvailabilityService {
    constructor({availabilityRepository = AvailabilityRepository.instance()} = {}) {
        this.availabilityRepository = availabilityRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    postAvailability(availability) {
        this.availabilityRepository.postAvailability(availability);
    }
}
module.exports = AvailabilityService
