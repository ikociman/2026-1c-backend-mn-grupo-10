const {NotFoundException} = require("../exception/HttpException");
const HeadquarterModel = require("./model/HeadquarterDao");
const Headquarter = require("../domain/Headquarter");

class HeadquarterRepository {
    constructor() {
        this.model = HeadquarterModel;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    mapHeadquarter(headquarterDoc) {
        return new Headquarter(
            headquarterDoc._id.toString(),
            headquarterDoc.name,
            headquarterDoc.address
        );
    }

    async getHeadquarters() {
        const headquarters = await this.model.find().lean();
        if (!headquarters) {
            throw new NotFoundException(`Headquarters not found`);
        }
        return headquarters.map(headquarter => this.mapHeadquarter(headquarter));
    }

    async getHeadquarterById(id) {
        const headquarter = await this.model.findById(id).lean();
        if (!headquarter) {
            throw new NotFoundException(`Headquarter with id ${id} not found`);
        }
        return this.mapHeadquarter(headquarter);
    }

    async getAllHeadquarters() {
        const headquarters = await this.model.find().lean();
        return headquarters.map(doc => this.mapHeadquarter(doc));
    }

    async getHeadquarterByName(name) {
        const headquarter = await this.model.findOne({ name }).lean();
        if (!headquarter) {
            throw new NotFoundException(`Headquarter with name ${name} not found`);
        }
        return this.mapHeadquarter(headquarter);
    }
}

module.exports = HeadquarterRepository;
