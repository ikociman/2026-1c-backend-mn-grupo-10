const { NotFoundException, BadRequestException } = require("../exception/HttpException");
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

            /*if (!procedureDoc) {
                throw new NotFoundException(`Procedure with code ${code} not found`);
            }*/

            return new Procedure(
                procedureDoc._id,
                procedureDoc.code,
                procedureDoc.name,
                procedureDoc.minutesDuration,
                procedureDoc.cost
            );
        } catch (error) {
            if (error instanceof NotFoundException) throw error;

            throw new Error(`Database error: ${error.message}`);
        }
    }

    async getProcedures(filters) {
        try {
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
                doc._id, //TODO: ver si usamos el ID aparte del code, en la BD se guarda bien igual
                doc.code,
                doc.name,
                doc.minutesDuration,
                doc.cost
            ));
        } catch (error) {
            console.error("Error al obtener procedimientos de la DB:", error.message);
            throw new Error("Could not retrieve procedures");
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

    async deleteProcedure(code) {
        try {

            const deletedDoc = await ProcedureModel.findOneAndDelete({ code: String(code) }).lean();

            if (!deletedDoc) {
                throw new NotFoundException(`Procedure with code ${code} not found`);
            }

            return true;

        } catch (error) {
            if (error instanceof NotFoundException) throw error;
            throw new Error(`Delete error: ${error.message}`);
        }
    }

    async updateProcedure(code, updateData) {
        try {
            const updatedDoc = await ProcedureModel.findOneAndUpdate(
                { code: String(code) }, // Filtro
                { $set: updateData }, // Datos a cambiar
                {
                    new: true,           // Devuelve el documento modificado, no el viejo
                    runValidators: true  // ¡Importante! Obliga a Zod/Mongoose a validar las reglas del Schema
                }
            ).lean();

            // if (!updatedDoc) throw new NotFoundException(`Procedure ${code} not found`);

            return new Procedure(
                null, //TODO: ver si usamos el ID aparte del code, en la BD se guarda bien igual
                updatedDoc.code,
                updatedDoc.name,
                updatedDoc.minuteDuration,
                updatedDoc.cost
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