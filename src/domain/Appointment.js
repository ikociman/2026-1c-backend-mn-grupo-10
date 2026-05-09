class Appointment{
    constructor(id, doctor, patient, dateHour, duration, headquarter, procedure, state, historicalState = [], cost){
        this.id = id
        this.doctor = doctor
        this.patient = patient
        this.dateHour = dateHour
        this.duration = duration
        this.startDate = dateHour
        this.headquarter = headquarter
        this.procedure = procedure
        this.state = state
        this.historicalState = historicalState
        this.cost = cost
        this.cancellationReason = null
    }

    getId(){
        return this.id
    }

    setId(id){
        this.id = id
    }

    getDoctor(){
        return this.doctor
    }

    getPatient(){
        return this.patient
    }

    getUser(){
        return this.patient;
    }

    getHeadquarter(){
        return this.headquarter
    }

    getProcedure(){
        return this.procedure
    }

    getState(){
        return this.state
    }

    getAppointmentStates(){
        return this.historicalState
    }

    getCost(){
        return this.cost
    }

    getDateHour(){
        return this.dateHour
    }

    getDuration(){
        return this.duration
    }

    getStartDate(){
        return this.startDate
    }

    getCancellationReason(){
        return this.cancellationReason;
    }

    getHistoricalState(){
        return this.historicalState;
    }

}

module.exports = Appointment