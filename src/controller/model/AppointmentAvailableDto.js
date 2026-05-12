class AppointmentAvailableDto{
    constructor(doctor, dateHour, duration, headquarter, procedure, cost){
        this.doctor = doctor
        this.dateHour = dateHour
        this.duration = duration
        this.headquarter = headquarter
        this.procedure = procedure
        this.cost = cost
    }
}

module.exports = AppointmentAvailableDto