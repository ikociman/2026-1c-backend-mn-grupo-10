const mongoose = require("mongoose");
const { WeekDay } = require("../../domain/WeekDay");

const doctorAvailabilitySchema = new mongoose.Schema({
    weekDay: {
        type: String,
        enum: Object.values(WeekDay),
        required: true,
    },
    startTime: {
        type: String,
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    headquarterId: {
        type: String,
        required: true
    }
});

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
        type: [doctorAvailabilitySchema],
        required: true,
        default: []
    }
});

const DoctorDao = mongoose.model('Doctor', doctorSchema);

module.exports = DoctorDao;
