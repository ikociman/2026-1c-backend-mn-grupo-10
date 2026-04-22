const {NotFoundException} = require("../exception/HttpException");
const Procedure = require("../domain/Procedure");

class ProcedureRepository {
    constructor() {
        this.procedures = [
            new Procedure("1", "CARD001", "Consulta Cardiología", 30, 500),
            new Procedure("2", "DERM001", "Consulta Dermatología", 30, 400),
            new Procedure("3", "ORTHO001", "Consulta Ortopedia", 45, 600),
            new Procedure("4", "NEURO001", "Consulta Neurología", 30, 550)
        ];
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    getProcedureById(id) {
        const procedure = this.procedures.find(procedure => procedure.id === id);
        if (procedure) {
            return Promise.resolve(procedure);
        }
        return Promise.reject(new NotFoundException(`Procedure with id ${id} not found`));
    }

}

module.exports = ProcedureRepository