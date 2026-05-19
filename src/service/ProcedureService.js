const ProcedureRepository = require('../dataBase/ProcedureRepository');
const { ProcedureResponse } = require('../dto/ProcedureDto');
const {NotFoundException} = require("../exception/HttpException");

class ProcedureService {
    constructor({ procedureRepository = ProcedureRepository.instance() } = {}) {
        this.procedureRepository = procedureRepository;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getProcedure(code) {
        return this.procedureRepository.getProcedureByCode(code)
            .then(procedure => ProcedureResponse.fromProcedure(procedure));
    }

    getProcedures(filters) {
        return this.procedureRepository.getProcedures(filters)
            .then(procedures => procedures.map(p => ProcedureResponse.fromProcedure(p)));
    }

    modifyProcedure(code, data) {
        return this.procedureRepository.updateProcedure(code, data)
            .then(procedure => ProcedureResponse.fromProcedure(procedure));

    }

    deleteProcedure(code) {
        return this.procedureRepository.deleteProcedure(code);
    }

    saveProcedure(procedureData) {
        return this.procedureRepository.saveProcedure(procedureData)
            .then(procedure => ProcedureResponse.fromProcedure(procedure));
    }

    async validateProceduresCodes(proceduresCodes) {
        await Promise.all(
            proceduresCodes.map(code => this.proceduresRepository.getProcedureByCode(code))
        );
    }
}
module.exports = ProcedureService
