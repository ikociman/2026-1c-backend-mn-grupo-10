const { WeekDay } = require("../domain/WeekDay.js");
const { z } = require("zod");
const AvailabilityService = require("../service/AvailabilityService.js")
const { BadRequestException } = require("../exception/HttpException.js")
const formatZodErrors = require("../utils/zodFormatError.js");
const { availabilityUrlParamsSchema, patchAvailabilityBodySchema, postAvailabilitySchema } = require("../utils/AvailabilitySchema.js");
const {postDoctorSchema} = require("../utils/DoctorSchema.js");
const DoctorService = require("../service/DoctorService");

class DoctorController {
    constructor({ availabilityService = AvailabilityService.instance(), doctorService = DoctorService.instance() } = {}) {
        this.availabilityService = availabilityService;
        this.doctorService = doctorService;
    }

    /**
     * @swagger
     * /doctors/{id}:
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
 *               $ref: '#/components/schemas/DoctorResponse'
 *       404:
 *         description: Doctor not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
    getDoctor(req, res, next) {
        const id = req.params.id;
        this.doctorService.getDoctor(id)
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    getDoctors(req, res, next) {
        this.doctorService.getDoctors()
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    /**
     * @swagger
     * /doctors/{doctorId}/availabilities:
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
     *             $ref: '#/components/schemas/CreateAvailabilityRequest'
*     responses:
 *       201:
 *         description: Availability created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: availability successfully created
 *       400:
 *         description: Validation error or doctor does not work at this headquarter
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Doctor not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Availability overlap
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
    postAvailability(req, res, next) {
        try {
            const body = req.body
            //const id = req.params.doctorId
            const id = req.user.id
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
     * /doctors:
     *   get:
     *     summary: Get all doctors
     *     tags: [Doctors]
     *     responses:
     *       200:
     *         description: List of all doctors
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/DoctorResponse'
     */
    getDoctors(req, res, next) {
        this.doctorService.getAllDoctors()
            .then(d => res.status(200).json(d))
            .catch(next);
    }

    /**
     * @swagger
     * /doctors/{doctorId}/availabilities/{availabilityWeekDay}/{availabilityStartTime}:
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
     *             $ref: '#/components/schemas/UpdateAvailabilityRequest'
*     responses:
 *       200:
 *         description: Availability updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AvailabilityResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Availability not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Availability overlap
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
    patchAvailability(req, res, next) {
        try {
            const body = req.body;
            const doctorId = req.user.id;

            const urlParamsResult = availabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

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
     * /doctors/{doctorId}/availabilities/{availabilityWeekDay}/{availabilityStartTime}:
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
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       404:
 *         description: Availability not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
    deleteAvailability(req, res, next) {
        try {

            const doctorId = req.user.id

            const urlParamsResult = availabilityUrlParamsSchema.safeParse(req.params);
            if (urlParamsResult.error) {
                const formattedErrors = formatZodErrors(urlParamsResult.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors);
            }

            const { availabilityWeekDay, availabilityStartTime } = urlParamsResult.data;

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

    postDoctor(req, res, next) {
        try {
            const body = req.body
            const result = postDoctorSchema.safeParse(body)
            if (result.error) {
                const formattedErrors = formatZodErrors(result.error.issues);
                throw new BadRequestException("Validation failed", formattedErrors)
            }
            this.doctorService.createDoctor(result.data)
                .then(() => res.status(201).json({
                    message: "doctor successfully created",
                    doctorId: res._id
                }))
                .catch(next)
        } catch (error) {
            next(error)
        }
    }



    static instance() {
        this._instance ||= new this();

        return this._instance;
    }

}
module.exports = DoctorController
