const ProcedureRepository = require('../dataBase/ProcedureRepository');

class ProcedureService {
    constructor({ procedureRepository = ProcedureRepository.instance() } = {}) {
        this.procedureRepository = procedureRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    async getProcedure(code) {
        return await this.procedureRepository.getProcedureByCode(code);
    }

    async saveProcedure(procedureData) {
        return await this.procedureRepository.saveProcedure(procedureData);
    }
}
module.exports = ProcedureService
