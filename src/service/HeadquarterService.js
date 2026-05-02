const HeadquarterRepository = require('../dataBase/HeadquarterRepository');
const { createLogger, formatForLog } = require('../logging/logger');

const log = createLogger('HeadquarterService');

class HeadquarterService {
    constructor({headquarterRepository = HeadquarterRepository.instance()} = {}) {
        this.headquarterRepository = headquarterRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getHeadquarter(id) {
        log.info(`getHeadquarter start id=${id}`);
        return this.headquarterRepository.getHeadquarterById(id).then((hq) => {
            log.info(`getHeadquarter ok id=${id} | ${formatForLog(hq)}`);
            return hq;
        });
    }


}
module.exports = HeadquarterService
