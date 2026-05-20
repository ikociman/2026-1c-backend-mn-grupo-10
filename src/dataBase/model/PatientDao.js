const mongoose = require("mongoose");
const {
    TOTAL_COVERAGE,
    PARTIAL_COVERAGE,
    NOT_COVERAGE
} = require("../../domain/CoverageLevel");


const patientProcedureCoverageSchema = new mongoose.Schema({
    procedureCode:{
      type: String,
      required: true
    },
    level: {
        type: String,
        enum: [TOTAL_COVERAGE, PARTIAL_COVERAGE, NOT_COVERAGE],
        required: true
    }
});

const patientHealthInsuranceSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    }
});

const patientPlanSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    procedureCoverages: {
        type: [patientProcedureCoverageSchema],
        required: true,
        default: []
    }
});

const patientSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    document: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    healthInsurance: {
        type: patientHealthInsuranceSchema,
        required: true
    },
    plan: {
        type: patientPlanSchema,
        required: true
    }
});

const PatientDao = mongoose.model("Patient", patientSchema);

module.exports = PatientDao;
