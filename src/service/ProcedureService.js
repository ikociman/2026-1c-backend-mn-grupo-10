const ProcedureRepository = require('../dataBase/ProcedureRepository');

class ProcedureService {
    constructor({procedureRepository = ProcedureRepository.instance()} = {}) {
        this.procedureRepository = procedureRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getProcedure(id){
        return this.procedureRepository.getProcedureById(id);
    }
}
module.exports = ProcedureService
