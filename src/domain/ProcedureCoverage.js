class ProcedureCoverage {
    constructor(procedureCode, level) {
        this.procedureCode = procedureCode
        this.level = level
    }

    getProcedureCode(){
        return this.procedureCode
    }

    getLevel(){
        return this.level
    }
}
module.exports = ProcedureCoverage