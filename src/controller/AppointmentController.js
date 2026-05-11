const AppointmentService = require('../service/AppointmentService');
const { patchAppointmentSchema, getAppointmentsQuerySchema, postAppointmentSchema, deleteAppointmentSchema,
    getAvailableAppointmentsSchema
} = require('../utils/AppointmentsSchema')
const formatZodErrors = require("../utils/zodFormatError");
const {BadRequestException} = require("../exception/HttpException");

class AppointmentController {
    constructor({appointmentService = AppointmentService.instance()} = {}) {
        this.appointmentService = appointmentService;
    }

    static instance(){
        this._instance ||= new this();
        return this._instance;
    }

    patchAppointment(req, res, next) {
        try {
            const userId = req.headers['x-user-id'];
            if (!userId) {
                return next(new BadRequestException("x-user-id header is required / Session Simulator"));
            }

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
        } catch(error) {
            next(error);
        }
    }

    getAppointment(req, res, next) {
        try{
            const appointmentId = req.params.appointmentId;
            return this.appointmentService
                .getAppointment(appointmentId)
                .then(appointments => res.status(200).json(appointments))
                .catch(next);
        }catch(error){
            next(error);
        }
    }

    deleteAppointment(req, res, next) {
        try{
            const validatedData = deleteAppointmentSchema.safeParse(req.body);
            if (validatedData.error) {
                const formattedErrors = formatZodErrors(validatedData.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const appointmentId = req.params.appointmentId;
            const { reason } = validatedData.data;

            return this.appointmentService
                .deleteAppointment(appointmentId, reason)  // <-- Pasar el reason
                .then(data => res.status(200).json(data))
                .catch(next);
        } catch(error) {
            next(error);
        }
    }

    getAppointments(req, res, next) {
        try{
        const validatedQuery = getAppointmentsQuerySchema.safeParse(req.query);

        if (validatedQuery.error) {
            const formattedErrors = formatZodErrors(validatedQuery.error.issues);
            return next(new BadRequestException("Validation failed", formattedErrors));
        }

        const {doctorId, patientId, startDate, endDate, state, procedureId} = validatedQuery.data;

        return this.appointmentService
            .getAppointments(doctorId, patientId, startDate, endDate, state, procedureId)
            .then(appointments => res.status(200).json(appointments))
            .catch(next);
    } catch(error){
        next(error);}
    }

    postAppointment(req, res, next) {
        try{
            const body = req.body
            const result = postAppointmentSchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }
            this.appointmentService.createAppointment(result.data)
                .then(appointment => res.status(201)
                    .json(appointment))
                .catch(next)

        } catch(error){
            next(error)
        }
    }

    getAvailableAppointments(req, res, next) {
        try{
            const pagination = this.extractPagination(req.query);
            const patientId = req.params.patientId;
            const validatedQuery = getAvailableAppointmentsSchema.safeParse(req.query);

            if (validatedQuery.error) {
                const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                return next(new BadRequestException("Validation failed", formattedErrors));
            }

            const {procedureId, doctorId, headquarterId, dateRangeFrom, dateRangeTo} = validatedQuery.data;

            this.appointmentService.getAvailableAppointments(patientId, procedureId, doctorId,
                headquarterId, dateRangeFrom, dateRangeTo, pagination)
                .then(result =>
                    res.status(200).json({
                        appointments: result.appointments,
                        pagination: {
                            page: pagination.page,
                            limit: pagination.limit,
                            totalPages: result.totalPages,
                            totalAppointments: result.totalAppointments
                        }
                    }))
                .catch(next)

        } catch(error){
            next(error);
        }
    }


    extractPagination(query) {
        const pageNumber = query?.page === undefined ? 1 : Number(query.page)
        const pageLimit = query?.limit === undefined ? 10 : Number(query.limit)

        this.validateIntegerPositive(pageNumber, "page")
        this.validateIntegerPositive(pageLimit, "limit")

        return { pageNumber, pageLimit }
    }

    validateIntegerPositive(number, parameter) {
        if (!Number.isInteger(number) || number <= 0) {
            throw new BadRequestException(`Parameter ${parameter} must be a positive integer`);
        }
    }
}

module.exports = AppointmentController