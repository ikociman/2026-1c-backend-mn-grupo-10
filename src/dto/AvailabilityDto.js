/**
 * @swagger
 * components:
 *   schemas:
 *     CreateAvailabilityRequest:
 *       type: object
 *       required:
 *         - weekDay
 *         - startTime
 *         - endTime
 *         - headquarterId
 *       properties:
 *         weekDay:
 *           type: string
 *           enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
 *         startTime:
 *           type: string
 *           format: time
 *         endTime:
 *           type: string
 *           format: time
 *         headquarterId:
 *           type: string
 *     UpdateAvailabilityRequest:
 *       type: object
 *       properties:
 *         weekDay:
 *           type: string
 *           enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
 *         startTime:
 *           type: string
 *           format: time
 *         endTime:
 *           type: string
 *           format: time
 *         headquarterId:
 *           type: string
 *     AvailabilityResponse:
 *       type: object
 *       properties:
 *         weekDay:
 *           type: string
 *         startTime:
 *           type: string
 *         endTime:
 *           type: string
 *         headquarterId:
 *           type: string
 *     AvailabilityCreated:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: availability successfully created
 *     AvailabilityDeleted:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: availability successfully deleted
 */

class AvailabilityResponse {
    constructor(weekDay, startTime, endTime, headquarterId) {
        this.weekDay = weekDay;
        this.startTime = startTime;
        this.endTime = endTime;
        this.headquarterId = headquarterId;
    }

    static fromAvailability(availability) {
        return new AvailabilityResponse(
            availability.getWeekDay(),
            availability.getStartTime(),
            availability.getEndTime(),
            availability.getHeadquarter().getId()
        );
    }
}

module.exports = { AvailabilityResponse };