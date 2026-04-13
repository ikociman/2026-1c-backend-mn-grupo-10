const weekDay = require("../domain/WeekDay.js");
const {z} = require("zod");
const Availability = require("../domain/Availability.js");
const AvailabilityService = require("../service/AvailabilityService.js")

const availabilitySchema = z.object({
    weekDay: weekDay,
    startTime: z.iso.time(),
    endTime: z.iso.time()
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

        const newAvailability = new Availability(result.data.weekDay, result.data.startTime, result.data.endTime)
        try{
            this.availabilityService.postAvailability(newAvailability)
            res.status(201).json("availability successfully created")
        }catch (e) {
            res.status(400).json({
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
