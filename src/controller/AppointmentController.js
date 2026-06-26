const AppointmentService = require('../service/AppointmentService');
const { patchAppointmentSchema, getAppointmentsQuerySchema, postAppointmentSchema, deleteAppointmentSchema,
    getAvailableAppointmentsSchema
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
     *         name: procedureCode
     *         schema:
     *           type: string
     *       - in: query
     *         name: state
     *         schema:
     *           type: string
     *           enum: [RESERVED, CONFIRMED, DONE, CANCELED, AWAITING]
     *       - in: query
     *         name: startDate
     *         schema:
     *           type: string
     *           format: date-time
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

            const { doctorId, patientId, startDate, endDate, state, procedureCode } = validatedQuery.data;

            if (req.user.role == "patient") {
                return this.appointmentService
                    .getAppointments(doctorId, req.user.id, startDate, endDate, state, procedureCode)
                    .then(appointments => res.status(200).json(appointments))
                    .catch(next);
            } else {
                return this.appointmentService
                    .getAppointments(req.user.id, patientId, startDate, endDate, state, procedureCode)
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
     *     summary: Create a new appointment
     *     tags: [Appointments]
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateAppointmentRequest'
     *     responses:
     *       201:
     *         description: Appointment created
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/AppointmentResponse'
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
            const body = req.body
            const result = postAppointmentSchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }

            const appointmentData = {
                ...result.data,
                patientId: req.user.id
            };

            this.appointmentService.createAppointment(appointmentData)
                .then(appointment => res.status(201)
                    .json(appointment))
                .catch(next)

        } catch (error) {
            next(error)
        }
    }

    /**
     * @swagger
     * /appointments/available:
     *   get:
     *     summary: Get available appointment slots
     *     tags: [Appointments]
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
     *         description: List of available appointments
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/AppointmentAvailableResponse'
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

    getAvailableAppointments(req, res, next) {
        try {
            const userId = req.user.userId;

            //TODO: ver de agregar error 403 si el que intenta obtener los slots es un doctor y no un paciente
            /*
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required"));
            }
            */

            const validatedQuery = getAvailableAppointmentsSchema.safeParse(req.query);

            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const { procedureCode, doctorId, headquarterId, date } = validatedQuery.data;

            this.appointmentService.getAvailableAppointments(userId, procedureCode, doctorId,
                headquarterId, date)
                .then(appointments =>
                    res.status(200)
                        .json(appointments))
                .catch(next)

        } catch (error) {
            next(error);
        }
    }

}

module.exports = AppointmentController