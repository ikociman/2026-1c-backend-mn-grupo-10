/**
 * @swagger
 * components:
 *   schemas:
 *     CreateProcedureRequest:
 *       type: object
 *       required:
 *         - code
 *         - name
 *         - minutesDuration
 *         - cost
 *       properties:
 *         code:
 *           type: string
 *           description: Procedure code
 *         name:
 *           type: string
 *           description: Procedure name
 *         minutesDuration:
 *           type: integer
 *           description: Procedure duration in minutes
 *         cost:
 *           type: number
 *           description: Procedure cost
 *     UpdateProcedureRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           description: Procedure name
 *         minutesDuration:
 *           type: integer
 *           description: Procedure duration in minutes
 *         cost:
 *           type: number
 *           description: Procedure cost
 *     ProcedureResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         code:
 *           type: string
 *         description:
 *           type: string
 *         durationMinutes:
 *           type: integer
 *         cost:
 *           type: number
 */

class ProcedureResponse {
    constructor(id, code, description, durationMinutes, cost) {
        this.id = id;
        this.code = code;
        this.description = description;
        this.durationMinutes = durationMinutes;
        this.cost = cost;
    }

    static fromProcedure(procedure) {
        return new ProcedureResponse(
            procedure.getId(),
            procedure.getCode(),
            procedure.getName(),
            procedure.getMinutesDuration(),
            procedure.getCost()
        );
    }
}

module.exports = { ProcedureResponse };