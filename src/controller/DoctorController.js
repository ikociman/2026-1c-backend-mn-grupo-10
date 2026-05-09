const { WeekDay } = require("../domain/WeekDay.js");
const {z} = require("zod");
const AvailabilityService = require("../service/AvailabilityService.js")
const { BadRequestException } = require("../exception/HttpException.js")
const formatZodErrors = require("../utils/zodFormatError.js");
const { availabilityUrlParamsSchema, patchAvailabilityBodySchema, postAvailabilitySchema } = require("../utils/AvailabilitySchema.js");
const DoctorService = require("../service/DoctorService");

/**
 * @swagger
 * components:
 *   schemas:
 *     Doctor:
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
 *     AvailabilityRequest:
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
 *           description: ISO 8601 time format (HH:mm:ss)
 *         endTime:
 *           type: string
 *           format: time
 *           description: ISO 8601 time format (HH:mm:ss)
 *         headquarterId:
 *           type: string
 *     AvailabilityUpdate:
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
 *   responses:
 *     AvailabilityCreated:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: availability successfully created
 *     AvailabilityUpdated:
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
 *     AvailabilityDeleted:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: availability successfully deleted
 */

class DoctorController {
    constructor({ availabilityService = AvailabilityService.instance(), doctorService = DoctorService.instance() } = {}) {
        this.availabilityService = availabilityService;
        this.doctorService = doctorService;
    }

    /**
     * @swagger
     * /api/doctors/{id}:
     *   get:
     *     summary: Get a doctor by ID
     *     tags: [Doctors]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: Doctor unique identifier
     *     responses:
     *       200:
     *         description: Doctor found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Doctor'
     *       404:
     *         description: Doctor not found
     */
    getDoctor(req, res, next) {
        const id = req.params.id;
        this.doctorService.getDoctor(id)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    /**
     * @swagger
     * /api/doctors/{doctorId}/availabilities:
     *   post:
     *     summary: Create a new availability for a doctor
     *     tags: [Doctors]
     *     parameters:
     *       - in: path
     *         name: doctorId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/AvailabilityRequest'
     *     responses:
     *       201:
     *         description: Availability created
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/AvailabilityCreated'
     *       400:
     *         description: Validation error or doctor does not work at this headquarter
     *       409:
     *         description: Availability overlap
     */
    postAvailability(req, res, next) {
        try {
            const body = req.body
            const id = req.params.doctorId
            const result = postAvailabilitySchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }
            this.availabilityService.createAvailability(id, result.data)
                .then(() => res.status(201).json({ message: "availability successfully created" }))
                .catch(next)
        } catch (error) {
            next(error)
        }
    }

    /**
     * @swagger
     * /api/doctors/{doctorId}/availabilities/{availabilityWeekDay}/{availabilityStartTime}:
     *   patch:
     *     summary: Update an existing availability for a doctor
     *     tags: [Doctors]
     *     parameters:
     *       - in: path
     *         name: doctorId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: availabilityWeekDay
     *         required: true
     *         schema:
     *           type: string
     *           enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
     *       - in: path
     *         name: availabilityStartTime
     *         required: true
     *         schema:
     *           type: string
     *           format: time
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/AvailabilityUpdate'
     *     responses:
     *       200:
     *         description: Availability updated
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/AvailabilityResponse'
     *       400:
     *         description: Validation error
     *       404:
     *         description: Availability not found
     *       409:
     *         description: Availability overlap
     */
    patchAvailability(req, res, next) {
        try {
            const body = req.body;

            const urlParamsResult = availabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { doctorId, availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

            let bodyResult = patchAvailabilityBodySchema.safeParse(body);
            if (bodyResult.error) {
                const formattedErrors = formatZodErrors(bodyResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            this.availabilityService.modifyAvailability(doctorId,
                availabilityWeekDay,
                availabilityStartTime,
                bodyResult.data)
                .then(d => res.status(200).json(d))
                .catch(next);
        }
        catch (error) {
            next(error);
        }
    }

    /**
     * @swagger
     * /api/doctors/{doctorId}/availabilities/{availabilityWeekDay}/{availabilityStartTime}:
     *   delete:
     *     summary: Delete an availability for a doctor
     *     tags: [Doctors]
     *     parameters:
     *       - in: path
     *         name: doctorId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: availabilityWeekDay
     *         required: true
     *         schema:
     *           type: string
     *           enum: [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY]
     *       - in: path
     *         name: availabilityStartTime
     *         required: true
     *         schema:
     *           type: string
     *           format: time
     *     responses:
     *       204:
     *         description: Availability deleted
     *       404:
     *         description: Availability not found
     */
    deleteAvailability(req, res, next) {
        try {

            const urlParamsResult = availabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { doctorId, availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

            this.availabilityService.deleteAvailability(doctorId,
                availabilityWeekDay,
                availabilityStartTime)
                .then(d => res.status(204).json(d))
                .catch(next);
        }
        catch (error) {
            next(error);
        }
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}
module.exports = DoctorController
