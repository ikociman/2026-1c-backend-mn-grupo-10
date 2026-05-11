import mongoose from "mongoose";
import {WeekDay} from "../../domain/WeekDay";
import Datetime from "zod/src/v3/benchmarks/datetime";

const doctorAvailabilitySchema = new mongoose.Schema({
    weekDay: {
        type: String,
        enum: WeekDay,
        required: true,
    },
    startTime: {
        type: Datetime,
        required: true
    },
    endTime: {
        type: Datetime,
        required: true
    },
    headquarterId: {
        type: String,
        required: true
    }
})

const doctorSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    registration: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    proceduresIds: {
        type: [String],
        required: true,
        default: []
    },
    headquartersIds: {
        type: [String],
        required: true,
        default: []
    },
    availabilities: {
        type: doctorAvailabilitySchema,
        required: true,
        default: []
    }
})
