const {
    AppointmentDoctorResponse,
    AppointmentHeadquarterResponse,
    AppointmentProcedureResponse
} = require("./AppointmentDto");

/**
 * @swagger
 * components:
 *   schemas:
 *     SlotResponse:
 *       type: object
 *       properties:
 *         doctor:
 *           $ref: '#/components/schemas/AppointmentDoctorResponse'
 *         dateHour:
 *           type: string
 *         duration:
 *           type: integer
 *         headquarter:
 *           $ref: '#/components/schemas/AppointmentHeadquarterResponse'
 *         procedure:
 *           $ref: '#/components/schemas/AppointmentProcedureResponse'
 *         cost:
 *           type: number
 */

class SlotResponse {
    constructor(doctor, dateHour, duration, headquarter, procedure, cost) {
        this.doctor = doctor;
        this.dateHour = dateHour;
        this.duration = duration;
        this.headquarter = headquarter;
        this.procedure = procedure;
        this.cost = cost;
    }

    static fromSlot(doctor, dateHour, duration, headquarter, procedure, cost) {
        return new SlotResponse(
            AppointmentDoctorResponse.fromDoctor(doctor),
            dateHour,
            duration,
            AppointmentHeadquarterResponse.fromHeadquarter(headquarter),
            AppointmentProcedureResponse.fromProcedure(procedure, duration, cost),
            cost
        );
    }
}

module.exports = { SlotResponse };
