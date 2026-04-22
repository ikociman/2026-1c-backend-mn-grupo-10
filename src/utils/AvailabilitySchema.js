const AvailabilityService = require("../service/AvailabilityService");
const formatZodErrors = require("./zodFormatError");
const {BadRequestException} = require("../exception/HttpException");
const {WeekDay} = require("../domain/WeekDay");
const {z} = require("zod");


const postAvailabilitySchema = z.object({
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


const availabilityUrlParamsSchema = z.object({
    doctorId: z.string(),
    availabilityWeekDay: WeekDay,
    availabilityStartTime: z.iso.time()
});

module.exports = {availabilityUrlParamsSchema, patchAvailabilityBodySchema, postAvailabilitySchema}
