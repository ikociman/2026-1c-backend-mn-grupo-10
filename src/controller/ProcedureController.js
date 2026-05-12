const ProcedureService = require("../service/ProcedureService");
const { z } = require("zod");
const formatZodErrors = require("../utils/zodFormatError.js");
const { BadRequestException } = require("../exception/HttpException.js")
const { createProcedureSchema, patchProcedureSchema } = require('../utils/ProcedureSchema.js');

class ProcedureController {
    constructor({ procedureService = ProcedureService.instance() } = {}) {
        this.procedureService = procedureService;
    }

    getProcedure(req, res, next) {
        const code = req.params.code;
        this.procedureService.getProcedure(code)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    getProcedures(req, res, next) {
        const filters = req.query;
        this.procedureService.getProcedures(filters)
            .then(d => res.status(200).json(d))
            .catch(next)
    }

    postProcedure(req, res, next) {
        try {
            const body = req.body
            const result = createProcedureSchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }
            this.procedureService.saveProcedure(result.data)
                .then(procedure => res.status(201)
                    .json(procedure))
                .catch(next)
        } catch (error) {
            next(error)
        }
    }

    patchProcedure(req, res, next) {
        try {
            const code = req.params.code
            const body = req.body;

            let bodyResult = patchProcedureSchema.safeParse(body);
            if (bodyResult.error) {
                const formattedErrors = formatZodErrors(bodyResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            this.procedureService.modifyProcedure(code,
                bodyResult.data)
                .then(p => res.status(200).json(p))
                .catch(next);
        }
        catch (error) {
            next(error);
        }
    }

    deleteProcedure(req, res, next) {
        try {
            const code = req.params.code

            this.procedureService.deleteProcedure(code)
                .then(p => res.status(204).json(p))
                .catch(next);
        } catch (error) {
            next(error)
        }
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = ProcedureController