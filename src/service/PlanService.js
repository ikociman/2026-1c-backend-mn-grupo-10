const {NOT_COVERAGE} = require("../domain/CoverageLevel");

class PlanService {
    constructor() {
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getCoverageLevel(plan, procedure){
        const procedureCoverages = plan.getProcedureCoverages().find(p => p.getProcedure().getId() === procedure.getId());
        if(!procedureCoverages){
            return NOT_COVERAGE
        }
        return procedureCoverages.getLevel()
    }

}
module.exports = PlanService
