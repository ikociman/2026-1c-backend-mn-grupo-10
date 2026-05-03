const ProcedureService = require("../service/ProcedureService");
const { z } = require("zod");
const formatZodErrors = require("../utils/zodFormatError.js");
const { BadRequestException } = require("../exception/HttpException.js")
const { createProcedureSchema } = require('../utils/ProcedureSchema.js');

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

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

module.exports = ProcedureController