const HeadquarterService = require('../service/HeadquarterService');

//TODO: agregar validacion con zod

class HeadquarterController {
    constructor() {
        this.headquarterService = HeadquarterService.instance();
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getHeadquarters(req, res, next) {
        this.headquarterService.getHeadquarters()
            .then(d => res.status(200).json(d))
            .catch(next);
    }
}

module.exports = HeadquarterController;