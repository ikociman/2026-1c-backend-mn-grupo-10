const express = require('express');
const router = express.Router();

const SystemController = require("../controller/SystemController.js")
const AvailabilityController = require("../controller/AvailabilityController");
const DoctorController = require("../controller/DoctorController.js");

const systemController = SystemController.instance()
const availabilityController = AvailabilityController.instance()
const doctorController = DoctorController.instance();

router.route("/healthcheck").get((req, res) => systemController.getHealth(req, res));
router.route("/doctors/:id").get((req, res, next) => doctorController.getDoctor(req, res, next));
router.route("/doctors/:doctorId/availabilities").post((req, res, next) => { availabilityController.postAvailability(req, res, next) });
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").patch((req, res, next) => availabilityController.patchAvailability(req, res, next));
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").delete((req, res, next) => availabilityController.deleteAvailability(req, res, next));

module.exports = router
