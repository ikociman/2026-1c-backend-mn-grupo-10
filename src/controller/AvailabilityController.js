const weekDay = require("../domain/WeekDay.js");
const {z} = require("zod");
const AvailabilityService = require("../service/AvailabilityService.js")
const { BadRequestException } = require("../exception/HttpException.js")
const formatZodErrors = require("../utils/zodFormatError.js");

const availabilitySchema = z.object({
    weekDay: weekDay,
    startTime: z.iso.time(),
    endTime: z.iso.time(),
    headquarterId: z.string()
}).refine((data) => data.startTime < data.endTime, {
    message: "Start time must be before end time",
    path: ["endTime"]
})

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
                .then(() => res.status(201).json({message: "availability successfully created"}))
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
module.exports = AvailabilityController
