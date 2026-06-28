const HeadquarterRepository = require('../dataBase/HeadquarterRepository');
const {NotFoundException} = require("../exception/HttpException");

class HeadquarterService {
    constructor({headquarterRepository = HeadquarterRepository.instance()} = {}) {
        this.headquarterRepository = headquarterRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getHeadquarters(){
        return this.headquarterRepository.getHeadquarters()
    }

    getHeadquarter(id){
        return this.headquarterRepository.getHeadquarterById(id)
    }

    getHeadquarterByName(name){
        return this.headquarterRepository.getHeadquarterByName(name)
    }

    getAllHeadquarters() {
        return this.headquarterRepository.getAllHeadquarters();
    }

    async validateHeadquartersIds(headquartersIds) {
        await Promise.all(
            headquartersIds.map(id => this.headquarterRepository.getHeadquarterById(id))
        );
    }
}
module.exports = HeadquarterService
