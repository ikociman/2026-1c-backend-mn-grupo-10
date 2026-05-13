const {NOT_COVERAGE} = require("../domain/CoverageLevel");

class PlanService {
    constructor() {
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getCoverageLevel(plan, procedure){
        if (!plan) {
            return NOT_COVERAGE;
        }

        const procedureCode = procedure.code;
        const procedureCoverages = plan.procedureCoverages;
        if (!procedureCoverages) {
            return NOT_COVERAGE;
        }

        const coverage = procedureCoverages.find((p) => p.procedureCode === procedureCode);

        if(!coverage){
            return NOT_COVERAGE
        }

        return coverage.level;
    }

}
module.exports = PlanService
