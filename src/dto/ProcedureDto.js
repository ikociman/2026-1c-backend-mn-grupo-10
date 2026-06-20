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
 *         - imageUrl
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
 *         imageUrl:
 *           type: string
 *           description: URL of the procedure image
 *         description:
 *           type: string
 *           description: Short description of the procedure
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
 *         imageUrl:
 *           type: string
 *           description: URL of the procedure image
 *         description:
 *           type: string
 *           description: Short description of the procedure
 *     ProcedureResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         code:
 *           type: string
 *         name:
 *           type: string
 *         durationMinutes:
 *           type: integer
 *         cost:
 *           type: number
 *         imageUrl:
 *           type: string
 *         description:
 *           type: string
 */

class ProcedureResponse {
    constructor(id, code, name, durationMinutes, cost, imageUrl, description) {
        this.id = id;
        this.code = code;
        this.name = name;
        this.durationMinutes = durationMinutes;
        this.cost = cost;
        this.imageUrl = imageUrl;
        this.description = description;
    }

    static fromProcedure(procedure) {
        return new ProcedureResponse(
            procedure.getId(),
            procedure.getCode(),
            procedure.getName(),
            procedure.getMinutesDuration(),
            procedure.getCost(),
            procedure.getImageUrl(),
            procedure.getDescription()
        );
    }
}

module.exports = { ProcedureResponse };