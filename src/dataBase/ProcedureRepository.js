const { NotFoundException } = require("../exception/HttpException");
const Procedure = require("../domain/Procedure");
const ProcedureModel = require("../dataBase/model/ProcedureDAO");

class ProcedureRepository {
    /*constructor() {
        this.procedures = [
            new Procedure("1", "CARD001", "Consulta Cardiología", 30, 500),
            new Procedure("2", "DERM001", "Consulta Dermatología", 30, 400),
            new Procedure("3", "ORTHO001", "Consulta Ortopedia", 45, 600),
            new Procedure("4", "NEURO001", "Consulta Neurología", 30, 550)
        ];
    }
    */

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    async getProcedureByCode(code) {
        try {
            const procedureDoc = await ProcedureModel.findOne({ code: String(code) }).lean();

            if (!procedureDoc) {
                throw new NotFoundException(`Procedure with code ${code} not found`);
            }

            return new Procedure(
                procedureDoc.id,
                procedureDoc.code,
                procedureDoc.name,
                procedureDoc.minuteDuration,
                procedureDoc.cost
            );
        } catch (error) {
            if (error instanceof NotFoundException) throw error;

            throw new Error(`Database error: ${error.message}`);
        }
    }

    async saveProcedure(data) {
        try {
            // const lastProcedure = await ProcedureModel.findOne().sort('-id').exec();
            // const nextId = lastProcedure ? lastProcedure.id + 1 : 1; 

            const newProcedure = new ProcedureModel({
                ...data
            });

            return await newProcedure.save();
        } catch (error) {
            throw error;
        }
    }
}

module.exports = ProcedureRepository