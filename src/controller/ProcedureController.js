const ProcedureService = require("../service/ProcedureService");
const formatZodErrors = require("../utils/zodFormatError.js");
const { BadRequestException } = require("../exception/HttpException.js")
const { createProcedureSchema, patchProcedureSchema } = require('../utils/ProcedureSchema.js');

class ProcedureController {
    constructor({ procedureService = ProcedureService.instance() } = {}) {
        this.procedureService = procedureService;
    }

    /**
     * @swagger
     * /procedures/{code}:
     *   get:
     *     summary: Get a procedure by code
     *     tags: [Procedures]
     *     parameters:
     *       - in: path
     *         name: code
     *         required: true
     *         schema:
     *           type: string
     *         description: Procedure code
     *     responses:
     *       200:
     *         description: Procedure found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ProcedureResponse'
     *       404:
     *         description: Procedure not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */
    getProcedure(req, res, next) {
        const code = req.params.code;
        this.procedureService.getProcedure(code)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    /**
     * @swagger
     * /procedures:
     *   get:
     *     summary: Get procedures by filters
     *     tags: [Procedures]
     *     parameters:
     *       - in: query
     *         name: code
     *         required: false
     *         schema:
     *           type: string
     *       - in: query
     *         name: name
     *         required: false
     *         schema:
     *           type: string
     *       - in: query
     *         name: minutesDuration
     *         required: false
     *         schema:
     *           type: integer
     *       - in: query
     *         name: cost
     *         required: false
     *         schema:
     *           type: number
     *     responses:
     *       200:
     *         description: Procedures found
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/ProcedureResponse'
     */
    getProcedures(req, res, next) {
        const filters = req.query;
        this.procedureService.getProcedures(filters)
            .then(d => res.status(200).json(d))
            .catch(next)
    }

    /**
     * @swagger
     * /procedures:
     *   post:
     *     summary: Create a new procedure
     *     tags: [Procedures]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateProcedureRequest'
     *     responses:
     *       201:
     *         description: Procedure created
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ProcedureResponse'
     *       400:
     *         description: Validation error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       409:
     *         description: Procedure code already in use
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */
    postProcedure(req, res, next) {
        try {
            if (req.user.role != "Doctor") {
                throw new BadRequestException("Only Doctors can modify procedures")
            }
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

    /**
     * @swagger
     * /procedures/{code}:
     *   patch:
     *     summary: Update a procedure
     *     tags: [Procedures]
     *     parameters:
     *       - in: path
     *         name: code
     *         required: true
     *         schema:
     *           type: string
     *         description: Procedure code
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateProcedureRequest'
     *     responses:
     *       200:
     *         description: Procedure updated
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ProcedureResponse'
     *       400:
     *         description: Validation error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       404:
     *         description: Procedure not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */
    patchProcedure(req, res, next) {
        try {

            if (req.user.role != "Doctor") {
                throw new BadRequestException("Only Doctors can modify procedures")
            }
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

    /**
     * @swagger
     * /procedures/{code}:
     *   delete:
     *     summary: Delete a procedure
     *     tags: [Procedures]
     *     parameters:
     *       - in: path
     *         name: code
     *         required: true
     *         schema:
     *           type: string
     *         description: Procedure code
     *     responses:
     *       204:
     *         description: Procedure deleted
     *       404:
     *         description: Procedure not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */
    deleteProcedure(req, res, next) {
        try {

            if (req.user.role != "Doctor") {
                throw new BadRequestException("Only Doctors can modify procedures")
            }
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