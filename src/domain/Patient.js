class Patient {
    constructor(id, userId, document, name, healthInsurance, plan) {
        this.id = id
        this.userId = userId
        this.document = document
        this.name = name
        this.healthInsurance = healthInsurance
        this.plan = plan
    }

    getId(){
        return this.id
    }

    getUserId(){
        return this.userId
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