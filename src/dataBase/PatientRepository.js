const {NotFoundException} = require("../exception/HttpException");
const PatientModel = require("./model/PatientDao");
const Patient = require("../domain/Patient");
const HealthInsurance = require("../domain/HealthInsurance");
const Plan = require("../domain/Plan");
const Procedure = require("../domain/Procedure");
const ProcedureCoverage = require("../domain/ProcedureCoverage");

class PatientRepository {
    constructor() {
        this.model = PatientModel;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    mapProcedureCoverage(cov) {
        const procedure = new Procedure(cov.procedureId, "", "", 0, 0);
        return new ProcedureCoverage(procedure, cov.level);
    }

    mapPlan(planDoc) {
        if (!planDoc) {
            return null;
        }
        const coverages = (planDoc.procedureCoverages ?? []).map((c) => this.mapProcedureCoverage(c));
        return new Plan(planDoc.id, planDoc.name, coverages);
    }

    mapHealthInsurance(hiDoc) {
        if (!hiDoc) {
            return null;
        }
        return new HealthInsurance(hiDoc.id, hiDoc.name);
    }

    mapPatient(patientDoc) {
        return new Patient(
            patientDoc._id.toString(),
            patientDoc.userId,
            patientDoc.document,
            patientDoc.name,
            this.mapHealthInsurance(patientDoc.healthInsurance),
            this.mapPlan(patientDoc.plan)
        );
    }

    async getPatientById(id) {
        const patient = await this.model.findById(id).lean();
        if (!patient) {
            throw new NotFoundException(`Patient with id ${id} not found`);
        }
        return this.mapPatient(patient);
    }
}

module.exports = PatientRepository;
