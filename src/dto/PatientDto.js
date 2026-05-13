/**
 * @swagger
 * components:
 *   schemas:
 *     PatientProcedureCoverageResponse:
 *       type: object
 *       properties:
 *         procedureCode:
 *           type: string
 *         level:
 *           type: string
 *     PatientPlanResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         procedureCoverages:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PatientProcedureCoverageResponse'
 *     PatientHealthInsuranceResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *     PatientResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *         document:
 *           type: string
 *         name:
 *           type: string
 *         healthInsurance:
 *           $ref: '#/components/schemas/PatientHealthInsuranceResponse'
 *         plan:
 *           $ref: '#/components/schemas/PatientPlanResponse'
 */

class PatientProcedureCoverageResponse {
    constructor(procedureCode, level) {
        this.procedureCode = procedureCode;
        this.level = level;
    }

    static fromProcedureCoverage(coverage) {
        return new PatientProcedureCoverageResponse(
            coverage.getProcedureCode(),
            coverage.getLevel()
        );
    }
}

class PatientPlanResponse {
    constructor(id, name, procedureCoverages) {
        this.id = id;
        this.name = name;
        this.procedureCoverages = procedureCoverages;
    }

    static fromPlan(plan) {
        if (!plan) {
            return null;
        }
        const coverages = plan.getProcedureCoverages()
            .map((coverage) => PatientProcedureCoverageResponse.fromProcedureCoverage(coverage));
        return new PatientPlanResponse(plan.getId(), plan.getName(), coverages);
    }
}

class PatientHealthInsuranceResponse {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }

    static fromHealthInsurance(healthInsurance) {
        if (!healthInsurance) {
            return null;
        }
        return new PatientHealthInsuranceResponse(healthInsurance.getId(), healthInsurance.getName());
    }
}

class PatientResponse {
    constructor(id, userId, document, name, healthInsurance, plan) {
        this.id = id;
        this.userId = userId;
        this.document = document;
        this.name = name;
        this.healthInsurance = healthInsurance;
        this.plan = plan;
    }

    static fromPatient(patient) {
        return new PatientResponse(
            patient.getId(),
            patient.getUserId(),
            patient.getDocument(),
            patient.getName(),
            PatientHealthInsuranceResponse.fromHealthInsurance(patient.getHealthInsurance()),
            PatientPlanResponse.fromPlan(patient.getPlan())
        );
    }
}

module.exports = {
    PatientResponse,
    PatientHealthInsuranceResponse,
    PatientPlanResponse,
    PatientProcedureCoverageResponse
};
