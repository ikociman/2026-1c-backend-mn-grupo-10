const AppointmentService = require('../service/AppointmentService');
const { patchAppointmentSchema, getAppointmentsQuerySchema, postAppointmentSchema } = require('../utils/AppointmentsSchema')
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
        return Promise.resolve()
            .then(() => {
                const validatedData = patchAppointmentSchema.safeParse(req.body);
                if (validatedData.error) {
                    const formattedErrors = formatZodErrors(validatedData.error.issues);
                    throw new BadRequestException("Validation failed", formattedErrors);
                }
                const appointmentId = req.params.appointmentId;
                const dataWithId = { ...validatedData.data, id: appointmentId };
                return this.appointmentService.updateAppointment(dataWithId);
            })
            .then(data => res.status(200).json(data))
            .catch(error => next(error));
    }

    getAppointments(req, res, next) {
        return Promise.resolve()
            .then(() => {
                const validatedQuery = getAppointmentsQuerySchema.safeParse(req.query);
                if (validatedQuery.error) {
                    const formattedErrors = formatZodErrors(validatedQuery.error.issues);
                    throw new BadRequestException("Validation failed", formattedErrors);
                }

                const {medicId, patientId, startDate, endDate, state, serviceId} = validatedQuery.data;

                return this.appointmentService.getAppointments(medicId, patientId, startDate, endDate, state, serviceId);
            })
            .then(appointments => res.status(200).json(appointments))
            .catch(error => next(error));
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
}

module.exports = AppointmentController