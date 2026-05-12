const Headquarter = require("../domain/Headquarter");
const {NotFoundException} = require("../exception/HttpException");

class HeadquarterRepository {
    constructor() {
        this.headquarters = [
            new Headquarter(
                "1",
                "Sanatorio 123",
                "Calle 123"
            ),
            new Headquarter(
                "2",
                "Sanatorio 456",
                "Calle 456"
            )
        ];
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getHeadquarterById(id){
        const headquarter = this.headquarters.find(headquarter => headquarter.id === id);
        if (headquarter) {
            return Promise.resolve(headquarter);
        }
        return Promise.reject(new NotFoundException(`Headquarter with id ${id} not found`));
    }

    getHeadquarterByName(name){
        const headquarter = this.headquarters.find(h => h.name === name);
        if (headquarter) {
            return Promise.resolve(headquarter);
        }
        return Promise.reject(new NotFoundException(`Headquarter with name ${name} not found`));
    }
}
module.exports = HeadquarterRepository
