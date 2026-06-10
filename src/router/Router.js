const express = require('express');
const router = express.Router();

const SystemController = require("../controller/SystemController.js");
const DoctorController = require("../controller/DoctorController.js");
const NotificationsController = require("../controller/NotificationsController")
const AppointmentController = require("../controller/AppointmentController");
const ScheduleController = require("../controller/ScheduleController");
const ProcedureController = require("../controller/ProcedureController.js");
const PatientController = require("../controller/PatientController");
const HeadquarterController = require("../controller/HeadquarterController");

const systemController = SystemController.instance();
const doctorController = DoctorController.instance();
const notificationsController = NotificationsController.instance();
const appointmentController = AppointmentController.instance();
const scheduleController = ScheduleController.instance();
const procedureController = ProcedureController.instance();
const patientController = PatientController.instance();
const headquarterController = HeadquarterController.instance();

router.route("/healthcheck").get((req, res) => systemController.getHealth(req, res));
router.route("/doctors/:id").get((req, res, next) => doctorController.getDoctor(req, res, next));
router.route("doctor").post((req, res, next) => doctorController.postDoctor(req, res, next));
router.route("/doctors/:doctorId/availabilities").post((req, res, next) => { doctorController.postAvailability(req, res, next) });
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").patch((req, res, next) => doctorController.patchAvailability(req, res, next));
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").delete((req, res, next) => doctorController.deleteAvailability(req, res, next));
router.route("/doctors").get((req, res, next) => doctorController.getDoctors(req, res, next));

router.route("/appointments").get((req, res, next) => appointmentController.getAppointments(req, res, next));
router.route("/schedules/slots").get((req, res, next) => scheduleController.getSlots(req, res, next));
router.route("/appointments").post((req,res,next) => appointmentController.postAppointment(req, res, next))
router.route("/appointments/:appointmentId").get((req, res, next) => appointmentController.getAppointment(req, res, next));
router.route("/appointments/:appointmentId").patch((req, res, next) => appointmentController.patchAppointment(req, res, next));
router.route("/appointments/:appointmentId").delete((req,res,next) => appointmentController.deleteAppointment(req, res, next))

router.route("/procedures").get((req, res, next) => procedureController.getProcedures(req, res, next));
router.route("/procedures/:code").get((req, res, next) => procedureController.getProcedure(req, res, next));
router.route("/procedures").post((req, res, next) => procedureController.postProcedure(req, res, next));
router.route("/procedures/:code").patch((req, res, next) => procedureController.patchProcedure(req, res, next));
router.route("/procedures/:code").delete((req, res, next) => procedureController.deleteProcedure(req, res, next));

router.route("/notifications").get((req, res, next) => notificationsController.getNotifications(req, res, next));
router.route("/notifications/:notificationId").patch((req, res, next) => notificationsController.patchNotification(req, res, next));

router.route("/patient/:id").get((req, res, next) => patientController.getPatient(req, res, next));

router.route("/headquarters").get((req, res, next) => headquarterController.getHeadquarters(req, res, next));

module.exports = router