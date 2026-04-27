class HealthInsurance {
    constructor(id, name, plans = []) {
        this.id = id
        this.name = name
        this.plans = plans
    }

    getId(){
        return this.id
    }

    getName(){
        return this.name
    }

    getPlan(){
        return this.plans
    }

}
module.exports = HealthInsurance