class Patient {
    constructor(id, user, document, name, healthInsurance, plan) {
        this.id = id
        this.user = user
        this.document = document
        this.name = name
        this.healthInsurance = healthInsurance
        this.plan = plan
    }

    getId(){
        return this.id
    }

    getUser(){
        return this.user
    }

    getDocument(){
        return this.document
    }

    getName(){
        return this.name
    }

    getHealthInsurance(){
        return this.healthInsurance
    }

    getPlan(){
        return this.plan
    }
}
module.exports = Patient