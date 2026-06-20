const { NotFoundException, BadRequestException, ConflictException } = require("../exception/HttpException");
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

        const procedureDoc = await ProcedureModel.findOne({ code: String(code) }).lean();

        if (!procedureDoc) {
            throw new NotFoundException(`Procedure with code ${code} not found`);
        }

        return new Procedure(
            procedureDoc._id,
            procedureDoc.code,
            procedureDoc.name,
            procedureDoc.minutesDuration,
            procedureDoc.cost,
            procedureDoc.imageUrl,
            procedureDoc.description
        );

    }

    async getProcedures(filters) {
        const mongoQuery = {};

        Object.keys(filters).forEach(key => {
            const value = filters[key];

            if (value !== undefined && value !== null && value !== '') {
                if (key === 'name') {
                    mongoQuery.name = { $regex: value, $options: 'i' };
                } else {
                    mongoQuery[key] = value;
                }
            }
        })


        const proceduresDocs = await ProcedureModel.find(mongoQuery).exec()//.lean();

        return proceduresDocs.map(doc => new Procedure(
            doc._id,
            doc.code,
            doc.name,
            doc.minutesDuration,
            doc.cost,
            doc.imageUrl,
            doc.description
        ));

    }

    async saveProcedure(data) {
        try {

            const newProcedure = new ProcedureModel({
                ...data
            });

            const savedDoc = await newProcedure.save({
                runValidators: true
            });

            return new Procedure(
                savedDoc._id,
                savedDoc.code,
                savedDoc.name,
                savedDoc.minutesDuration,
                savedDoc.cost,
                savedDoc.imageUrl,
                savedDoc.description
            );
        } catch (error) {
            if (error.code === 11000) {
                throw new ConflictException("Procedure code already in use");
            } else {
                throw error;
            }
        }
    }

    async deleteProcedure(code) {
        try {

            const deletedDoc = await ProcedureModel.findOneAndDelete({ code: String(code) }).lean();

            if (!deletedDoc) {
                throw new NotFoundException(`Procedure with code ${code} not found`);
            }

            return true;

        } catch (error) {
            throw error;
        }
    }

    async updateProcedure(code, updateData) {
        try {
            const updatedDoc = await ProcedureModel.findOneAndUpdate(
                { code: String(code) }, // Filtro
                { $set: updateData }, // Datos a cambiar
                {
                    new: true,
                    runValidators: true
                }
            ).lean();

            if (!updatedDoc) throw new NotFoundException(`Procedure ${code} not found`);

            return new Procedure(
                updatedDoc._id,
                updatedDoc.code,
                updatedDoc.name,
                updatedDoc.minutesDuration,
                updatedDoc.cost,
                updatedDoc.imageUrl,
                updatedDoc.description
            );
        } catch (error) {
            if (error.code === 11000) {
                throw new BadRequestException("El código del procedimiento ya está en uso");
            }
            throw error;
        }
    }
}

module.exports = ProcedureRepository