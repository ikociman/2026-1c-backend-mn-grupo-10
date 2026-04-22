class ProcedureCoverage {
    constructor(procedure, level) {
        this.procedure = procedure
        this.level = level
    }

    getProcedure(){
        return this.procedure
    }

    getLevel(){
        return this.level
    }
}
module.exports = ProcedureCoverage