const weekDay = require("../domain/WeekDay.js");
const {z} = require("zod");
const Availability = require("../domain/Availability.js");
const AvailabilityService = require("../service/AvailabilityService.js")

const availabilitySchema = z.object({
    doctorId: z.string(),
    weekDay: weekDay,
    startTime: z.iso.time(),
    endTime: z.iso.time()
}).refine((data) => data.startTime < data.endTime, {
    message: "startTime debe ser anterior a endTime",
    path: ["endTime"]
})


class AvailabilityController {
    constructor({ availabilityService = AvailabilityService.instance() } = {}) {
        this.availabilityService = availabilityService;
    }


    postAvailability(req, res) {
        const body = req.body
        const result = availabilitySchema.safeParse(body)
        if (result.error) {
            res.status(400).json({
                error: result.error.issues
            })
        }

        try{
            this.availabilityService.postAvailability(result.data)
            res.status(201).json("availability successfully created")
        }catch (e) {
            res.status(e.status).json({
                error: e.message
            })
        }
        //TODO preguntar a los profes como se manejan los errores en js



    }
    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}
module.exports = AvailabilityController
