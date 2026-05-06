const express = require('express');
const router = express.Router();

const SystemController = require("../controller/SystemController.js")
const DoctorController = require("../controller/DoctorController.js");
const AppointmentController = require("../controller/AppointmentController")
const NotificationsController = require("../controller/NotificationsController")

const systemController = SystemController.instance()
const doctorController = DoctorController.instance();
const appointmentController = AppointmentController.instance()
const notificationsController = NotificationsController.instance();

router.route("/healthcheck").get((req, res) => systemController.getHealth(req, res));
router.route("/doctors/:id").get((req, res, next) => doctorController.getDoctor(req, res, next));
router.route("/doctors/:doctorId/availabilities").post((req, res, next) => { doctorController.postAvailability(req, res, next) });
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").patch((req, res, next) => doctorController.patchAvailability(req, res, next));
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").delete((req, res, next) => doctorController.deleteAvailability(req, res, next));
router.route("/appointments/:appointmentId").patch((req, res, next) => appointmentController.patchAppointment(req, res, next));
router.route("/appointments/:appointmentId").get((req, res, next) => appointmentController.getAppointment(req, res, next));
router.route("/appointments").get((req, res, next) => appointmentController.getAppointments(req, res, next));
router.route("/appointments").post((req,res,next) => appointmentController.postAppointment(req, res, next))
router.route("/appointments/:appointmentId").delete((req,res,next) => appointmentController.deleteAppointment(req, res, next))
router.route("/notifications").get((req, res, next) => notificationsController.getNotifications(req, res, next));
router.route("/notifications/:notificationId").patch((req, res, next) => notificationsController.patchNotification(req, res, next));

module.exports = router