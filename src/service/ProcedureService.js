const ProcedureRepository = require('../dataBase/ProcedureRepository');

class ProcedureService {
    constructor({ procedureRepository = ProcedureRepository.instance() } = {}) {
        this.procedureRepository = procedureRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getProcedure(code) {
        return this.procedureRepository.getProcedureByCode(code);
    }

    getProcedures() {
        return this.procedureRepository.getProcedures();
    }

    modifyProcedure(code, data) {
        return this.procedureRepository.updateProcedure(code, data);

    }

    deleteProcedure(code) {
        return this.procedureRepository.deleteProcedure(code);
    }

    saveProcedure(procedureData) {
        return this.procedureRepository.saveProcedure(procedureData);
    }
}
module.exports = ProcedureService
