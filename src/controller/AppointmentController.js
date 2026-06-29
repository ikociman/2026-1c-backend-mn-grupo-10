const AppointmentService = require('../service/AppointmentService');
const { patchAppointmentSchema, getAppointmentsQuerySchema, postAppointmentsSchema, deleteAppointmentSchema
} = require('../utils/AppointmentsSchema')
const formatZodErrors = require("../utils/zodFormatError");
const { BadRequestException } = require("../exception/HttpException");

class AppointmentController {
    constructor({ appointmentService = AppointmentService.instance() } = {}) {
        this.appointmentService = appointmentService;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

    /**
     * @swagger
     * /appointments/{appointmentId}:
     *   patch:
     *     summary: Update an existing appointment
     *     tags: [Appointments]
     *     parameters:
     *       - in: path
     *         name: appointmentId
     *         required: true
     *         schema:
     *           type: string
     *         description: Appointment unique identifier
     *       - in: header
     *         name: x-user-id
     *         required: true
     *         schema:
     *           type: string
     *         description: User ID for authorization
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateAppointmentRequest'
     *     responses:
     *       200:
     *         description: Appointment updated
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/AppointmentResponse'
     *       400:
     *         description: Validation error or invalid state transition
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       404:
     *         description: Appointment not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       409:
     *         description: Conflict - appointment already occurred
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */

    patchAppointment(req, res, next) {
        try {
            const userId = req.user.userId;
            /*
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required"));
            }
                */

            const validatedData = patchAppointmentSchema.safeParse(req.body);
            if (validatedData.error) {
                const formattedErrors = formatZodErrors(validatedData.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const appointmentId = req.params.appointmentId;
            const changes = validatedData.data;

            return this.appointmentService
                .updateAppointment(appointmentId, changes, userId)
                .then(data => res.status(200).json(data))
                .catch(next);
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /appointments/{appointmentId}:
     *   get:
     *     summary: Get an appointment by ID
     *     tags: [Appointments]
     *     parameters:
     *       - in: path
     *         name: appointmentId
     *         required: true
     *         schema:
     *           type: string
     *         description: Appointment unique identifier
     *     responses:
     *       200:
     *         description: Appointment found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/AppointmentResponse'
     *       404:
     *         description: Appointment not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */

    getAppointment(req, res, next) {
        try {
            const appointmentId = req.params.appointmentId;
            return this.appointmentService
                .getAppointment(appointmentId)
                .then(appointments => res.status(200).json(appointments))
                .catch(next);
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /appointments/{appointmentId}:
     *   delete:
     *     summary: Cancel an appointment
     *     tags: [Appointments]
     *     parameters:
     *       - in: path
     *         name: appointmentId
     *         required: true
     *         schema:
     *           type: string
     *         description: Appointment unique identifier
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/DeleteAppointmentRequest'
     *     responses:
     *       204:
     *         description: Appointment cancelled
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: Appointment canceled
     *       400:
     *         description: Cannot cancel appointment less than 1 hour before
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       404:
     *         description: Appointment not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       409:
     *         description: Cannot cancel appointment in DONE or CANCELED state
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */

    deleteAppointment(req, res, next) {
        try {
            const validatedData = deleteAppointmentSchema.safeParse(req.body);
            if (validatedData.error) {
                const formattedErrors = formatZodErrors(validatedData.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const appointmentId = req.params.appointmentId;
            const userId = req.user.userId;

            /*
            if (!userId) {
                return next(new BadRequestException("Missing user id."))
            }
            */
            const { reason } = validatedData.data;

            return this.appointmentService
                .deleteAppointment(appointmentId, reason, userId)
                .then(() => res.status(204).json({}))
                .catch(next);
        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /appointments:
     *   get:
     *     summary: Get appointments with optional filters
     *     tags: [Appointments]
     *     parameters:
     *       - in: query
     *         name: doctorId
     *         schema:
     *           type: string
     *       - in: query
     *         name: patientId
     *         schema:
     *           type: string
 *       - in: query
 *         name: headquarterId
 *         schema:
 *           type: string
 *       - in: query
 *         name: procedureCode
 *         schema:
 *           type: string
     *       - in: query
     *         name: state
     *         schema:
     *           type: string
     *           enum: [RESERVED, CONFIRMED, DONE, CANCELED]
     *       - in: query
     *         name: startDate
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortDirection
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *           minimum: 1
     *       - in: query
     *         name: endDate
     *         schema:
     *           type: string
     *           format: date-time
     *     responses:
     *       200:
     *         description: List of appointments
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/AppointmentResponse'
     *       400:
     *         description: Validation error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     */

    getAppointments(req, res, next) {
        try {
            const validatedQuery = getAppointmentsQuerySchema.safeParse(req.query);

            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const { doctorId, patientId, headquarterId, startDate, endDate, state, procedureCode, search, sortDirection, page, pageSize } = validatedQuery.data;

            if (req.user.role == "Patient") {
                return this.appointmentService
                    .getAppointments(doctorId, req.user.id, startDate, endDate, state, procedureCode, headquarterId, search, sortDirection, page, pageSize)
                    .then(appointments => res.status(200).json(appointments))
                    .catch(next);
            } else {
                return this.appointmentService
                    .getAppointments(req.user.id, patientId, startDate, endDate, state, procedureCode, headquarterId, search, sortDirection, page, pageSize)
                    .then(appointments => res.status(200).json(appointments))
                    .catch(next);
            }


        } catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /appointments:
     *   post:
     *     summary: Create one or more appointments
     *     tags: [Appointments]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateAppointmentsRequest'
     *           example:
     *             - doctorId: "64f000000000000000000001"
     *               dateHour: "2099-12-14T10:00:00.000Z"
     *               headquarterId: "64f000000000000000000002"
     *               procedureCode: "CARDIOLOGY"
     *             - doctorId: "64f000000000000000000003"
     *               dateHour: "2099-12-14T11:00:00.000Z"
     *               headquarterId: "64f000000000000000000002"
     *               procedureCode: "DERMATOLOGY"
     *     responses:
     *       201:
     *         description: Appointments created
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/AppointmentResponse'
     *       400:
     *         description: Validation error or doctor not available
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ValidationErrorResponse'
     *       404:
     *         description: Doctor, patient, headquarter or procedure not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       409:
     *         description: Conflict - overlapping appointment
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     */

    postAppointment(req, res, next) {
        try {
            const result = postAppointmentsSchema.safeParse(req.body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }

            const appointmentsData = result.data.map((appointment) => ({
                ...appointment,
                patientId: req.user.id
            }));

            this.appointmentService.createAppointments(appointmentsData)
                .then(appointments => res.status(201).json(appointments))
                .catch(next)

        } catch (error) {
            next(error)
        }
    }

}

module.exports = AppointmentController
