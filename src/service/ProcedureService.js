const ProcedureRepository = require('../dataBase/ProcedureRepository');
const { createLogger, formatForLog } = require('../logging/logger');

const log = createLogger('ProcedureService');

class ProcedureService {
    constructor({procedureRepository = ProcedureRepository.instance()} = {}) {
        this.procedureRepository = procedureRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getProcedure(id) {
        log.info(`getProcedure start id=${id}`);
        return this.procedureRepository.getProcedureById(id).then((procedure) => {
            log.info(`getProcedure ok id=${id} | ${formatForLog(procedure)}`);
            return procedure;
        });
    }
}
module.exports = ProcedureService
