const {z} = require("zod");
const {WeekDay} = require("../domain/WeekDay");
const {postAvailabilitySchema} = require("./AvailabilitySchema");


const postDoctorSchema = z.object({
    userId: z.string(),
    name: z.string(),
    registration: z.string(),
    proceduresCodes: [z.string()],
    headquartersIds: [z.string()],
    availabilities: z.array(postAvailabilitySchema)
})

module.exports = postDoctorSchema