/**
 * @typedef {Object} Patient
 * @property {string} id
 * @property {string} userId
 * @property {string} document
 * @property {string} name
 */

/**
 * @typedef {Object} Doctor
 * @property {string} id
 * @property {string} userId
 * @property {string} name
 * @property {string} registration
 */

/**
 * @typedef {Object} Headquarter
 * @property {string} name
 * @property {string} address
 */

/**
 * @typedef {Object} Procedure
 * @property {string} code
 * @property {string} name
 */

/**
 * @typedef {Object} ChangeState
 * @property {Date} dateHour
 * @property {string} state
 * @property {string} reason
 */

/**
 * Represents an Appointment in the domain.
 */
class Appointment{
    /**
     * @param {string} id - The unique identifier of the appointment
     * @param {Doctor} doctor - The doctor assigned to the appointment
     * @param {Patient} patient - The patient for the appointment
     * @param {Date} dateHour - The date and time of the appointment
     * @param {number} duration - The duration of the appointment in minutes
     * @param {Headquarter} headquarter - The location/headquarter of the appointment
     * @param {Procedure} procedure - The procedure to be performed
     * @param {string} state - The current state of the appointment
     * @param {ChangeState[]} [historicalState=[]] - History of state changes
     * @param {number} cost - The cost of the appointment
     */
    constructor(id, doctor, patient, dateHour, duration, headquarter, procedure, state, historicalState = [], cost){
        this.id = id
        this.doctor = doctor
        this.patient = patient
        this.dateHour = dateHour
        this.duration = duration
        this.headquarter = headquarter
        this.procedure = procedure
        this.state = state
        this.historicalState = historicalState
        this.cost = cost
    }
}

module.exports = Appointment
