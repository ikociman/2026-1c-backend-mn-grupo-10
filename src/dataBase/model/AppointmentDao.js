const mongoose = require('mongoose')
const { APPOINTMENT_STATES, APPOINTMENT_STATE_RESERVED } = require('../../domain/AppointmentState')

const appointmentPatientSchema = new mongoose.Schema({
    id: {type: String, required: true},
    userId: {type: String, required: true},
    document: { type: String },
    name: { type: String, required: true },
})

const appointmentDoctorSchema = new mongoose.Schema({
    id: {type: String, required: true},
    userId: {type: String, required: true},
    name: { type: String, required: true },
    registration: { type: String, required: true },
})

const appointmentHeadquarterSchema = new mongoose.Schema({
    id: { type: String },
    name: { type: String, required: true },
    address: { type: String, required: true },
})

const appointmentProcedureSchema = new mongoose.Schema({
    code: { type: String, required: true },
    name: { type: String, required: true }
})

const appointmentChangeStateSchema = new mongoose.Schema({
    dateHour: { type: Date, required: true },
    state: { type: String, enum: APPOINTMENT_STATES, required: true },
    reason: { type: String, required: true },
})

const appointmentSchema = new mongoose.Schema({
    patient: {
        type: appointmentPatientSchema,
        required: true,
    },
    doctor: {
        type: appointmentDoctorSchema,
        required: true
    },
    dateHour: {
        type: Date,
        required: true
    },
    duration: {
        type: Number,
        required: true
    },
    headquarter: {
        type: appointmentHeadquarterSchema,
        required: true
    },
    procedure: {
        type: appointmentProcedureSchema,
        required: true
    },
    state: {
        type: String,
        enum: APPOINTMENT_STATES,
        required: true
    },
    historicalState: {
        type: [appointmentChangeStateSchema],
        required: false,
        default: []
    },
    cost: {
        type: Number,
        required: true
    }
})

const AppointmentDao = mongoose.model('Appointment', appointmentSchema)

module.exports = { AppointmentDao }
