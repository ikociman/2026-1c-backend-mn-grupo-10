const {NOT_COVERAGE} = require("../domain/CoverageLevel");
const { createLogger, formatForLog } = require("../logging/logger");

const log = createLogger('PlanService');

class PlanService {
    constructor() {
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

    getCoverageLevel(plan, procedure) {
        const planId = plan.getId?.() ?? plan.id ?? '?';
        log.info(`getCoverageLevel start planId=${planId} procedureId=${procedure.getId()}`);
        const procedureCoverages = plan.getProcedureCoverages().find(p => p.getProcedure().getId() === procedure.getId());
        if(!procedureCoverages){
            log.info(
                `getCoverageLevel ok (no coverage row) | ${formatForLog({ planId, procedure, level: NOT_COVERAGE })}`,
            );
            return NOT_COVERAGE
        }
        const level = procedureCoverages.getLevel();
        log.info(
            `getCoverageLevel ok | ${formatForLog({ planId, procedure, procedureCoverage: procedureCoverages, level })}`,
        );
        return level
    }

}
module.exports = PlanService
