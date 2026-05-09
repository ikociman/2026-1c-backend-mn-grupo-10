const { ProcedureResponse } = require('./ProcedureDto');
const { HeadquarterResponse } = require('./HeadquarterDto');
const { AvailabilityResponse } = require('./AvailabilityDto');

/**
 * @swagger
 * components:
 *   schemas:
 *     DoctorResponse:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Doctor unique identifier
 *         name:
 *           type: string
 *           description: Doctor name
 *         registration:
 *           type: string
 *           description: Doctor registration number
 *         procedures:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/ProcedureResponse'
 *         headquarters:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/HeadquarterResponse'
 *         availabilities:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AvailabilityResponse'
 */

class DoctorResponse {
    constructor(id, name, registration, procedures, headquarters, availabilities) {
        this.id = id;
        this.name = name;
        this.registration = registration;
        this.procedures = procedures;
        this.headquarters = headquarters;
        this.availabilities = availabilities;
    }

    static fromDoctor(doctor) {
        return new DoctorResponse(
            doctor.getId(),
            doctor.getName(),
            doctor.getRegistration(),
            doctor.getProcedures().map(p => ProcedureResponse.fromProcedure(p)),
            doctor.getHeadquarters().map(h => HeadquarterResponse.fromHeadquarter(h)),
            doctor.getAvailabilities().map(a => AvailabilityResponse.fromAvailability(a))
        );
    }
}


module.exports = { DoctorResponse };