class Plan{
    constructor(id, name, procedureCoverages) {
        this.id = id
        this.name = name
        this.procedureCoverages = procedureCoverages
    }

    getId(){
        return this.id
    }

    getName(){
        return this.name
    }

    getProcedureCoverages(){
        return this.procedureCoverages
    }
}
module.exports = Plan