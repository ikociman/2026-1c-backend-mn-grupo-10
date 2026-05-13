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
 *         userId:
 *           type: string
 *           description: Doctor user identifier
 *         registration:
 *           type: string
 *           description: Doctor registration number
 *         proceduresCodes:
 *           type: array
 *           items:
 *             type: string
 *         headquartersIds:
 *           type: array
 *           items:
 *             type: string
 *         availabilities:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/AvailabilityResponse'
 */

class DoctorResponse {
    constructor(id, name, userId, registration, proceduresCodes, headquartersIds, availabilities) {
        this.id = id;
        this.name = name;
        this.userId = userId;
        this.registration = registration;
        this.proceduresCodes = proceduresCodes;
        this.headquartersIds = headquartersIds;
        this.availabilities = availabilities;
    }

    /**
     * 
     * @param {Doctor} doctor 
     * @returns 
     */
    static fromDoctor(doctor) {
        return new DoctorResponse(
            doctor.getId(),
            doctor.getName(),
            doctor.getUserId(),
            doctor.getRegistration(),
            doctor.getProceduresCodes(),
            doctor.getHeadquartersIds(),
            doctor.getAvailabilities().map(a => AvailabilityResponse.fromAvailability(a))
        );
    }
}


module.exports = { DoctorResponse };