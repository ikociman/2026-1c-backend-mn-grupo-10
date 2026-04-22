const { WeekDay } = require("../domain/WeekDay.js");
const {z} = require("zod");
const AvailabilityService = require("../service/AvailabilityService.js")
const { BadRequestException } = require("../exception/HttpException.js")
const formatZodErrors = require("../utils/zodFormatError.js");

const availabilitySchema = z.object({
    weekDay: WeekDay,
    startTime: z.iso.time(),
    endTime: z.iso.time(),
    headquarterId: z.string()
}).refine((data) => data.startTime < data.endTime, {
    message: "Start time must be before end time",
    path: ["endTime"]
})

const patchAvailabilityBodySchema = z.object({
    startTime: z.iso.time().optional(),
    endTime: z.iso.time().optional(),
    headquarterId: z.string().optional()
});


//TODO: revisar cambiar el nombre porque tmbn se usan como path params en el DELETE
const patchAvailabilityUrlParamsSchema = z.object({
    doctorId: z.string(),
    availabilityWeekDay: WeekDay,
    availabilityStartTime: z.iso.time()
});

class AvailabilityController {
    constructor({ availabilityService = AvailabilityService.instance() } = {}) {
        this.availabilityService = availabilityService;
    }


    postAvailability(req, res, next) {
        try {
            const body = req.body
            const id = req.params.doctorId
            const result = availabilitySchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }
            this.availabilityService.createAvailability(id, result.data)
                .then(() => res.status(201).json({ message: "availability successfully created" }))
                .catch(next)
        } catch (error) {
            next(error)
        }
    }

    patchAvailability(req, res, next) {
        try {
            const body = req.body;

            const urlParamsResult = patchAvailabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { doctorId, availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

            let bodyResult = patchAvailabilityBodySchema.safeParse(body);
            if (bodyResult.error) {
                const formattedErrors = formatZodErrors(bodyResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            this.availabilityService.modifyAvailability(doctorId,
                availabilityWeekDay,
                availabilityStartTime,
                bodyResult.data)
                .then(d => res.status(200).json(d))
                .catch(next);
        }
        catch (error) {
            next(error);
        }
    }

    deleteAvailability(req, res, next) {
        try {

            const urlParamsResult = patchAvailabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { doctorId, availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

            this.availabilityService.deleteAvailability(doctorId,
                availabilityWeekDay,
                availabilityStartTime)
                .then(d => res.status(204).json(d))
                .catch(next);
        }
        catch (error) {
            next(error);
        }
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}
module.exports = AvailabilityController
