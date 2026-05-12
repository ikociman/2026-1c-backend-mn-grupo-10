const HeadquarterRepository = require('../dataBase/HeadquarterRepository');

class HeadquarterService {
    constructor({headquarterRepository = HeadquarterRepository.instance()} = {}) {
        this.headquarterRepository = headquarterRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getHeadquarter(id){
        return this.headquarterRepository.getHeadquarterById(id)
    }

    getHeadquarterByName(name){
        return this.headquarterRepository.getHeadquarterByName(name)
    }
}
module.exports = HeadquarterService
