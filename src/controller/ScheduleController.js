const ScheduleService = require('../service/ScheduleService');
const { getSlotsQuerySchema } = require('../utils/ScheduleSchema');
const formatZodErrors = require("../utils/zodFormatError");
const { BadRequestException } = require("../exception/HttpException");

class ScheduleController {
    constructor({ scheduleService = ScheduleService.instance() } = {}) {
        this.scheduleService = scheduleService;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    /**
     * @swagger
     * /schedules/slots:
     *   get:
     *     summary: Get available schedule slots
     *     tags: [Schedules]
     *     parameters:
     *       - in: header
     *         name: x-user-id
     *         required: true
     *         schema:
     *           type: string
     *         description: User ID for authorization
     *       - in: query
     *         name: procedureCode
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: doctorId
     *         schema:
     *           type: string
     *       - in: query
     *         name: headquarterId
     *         schema:
     *           type: string
     *       - in: query
     *         name: date
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *     responses:
     *       200:
     *         description: List of available schedule slots
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/SlotResponse'
     *       400:
     *         description: Validation error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       404:
     *         description: Patient, procedure or doctor not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */

    getSlots(req, res, next) {
        try {
            const userId = req.headers['x-user-id'];
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required"));
            }

            const validatedQuery = getSlotsQuerySchema.safeParse(req.query);

            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const { procedureCode, doctorId, headquarterId, date } = validatedQuery.data;

            this.scheduleService.getSlots(userId, procedureCode, doctorId, headquarterId, date)
                .then(slots => res.status(200).json(slots))
                .catch(next);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = ScheduleController;
