const express = require('express');
const router = express.Router();

const { verificarToken } = require("../middleware/AuthHandler.js");

const SystemController = require("../controller/SystemController.js");
const DoctorController = require("../controller/DoctorController.js");
const NotificationsController = require("../controller/NotificationsController")
const AppointmentController = require("../controller/AppointmentController");
const ProcedureController = require("../controller/ProcedureController.js");
const AuthController = require('../controller/AuthController');
const UserController = require('../controller/UserController');
const HeadquarterController = require('../controller/HeadquarterController');

const systemController = SystemController.instance();
const doctorController = DoctorController.instance();
const notificationsController = NotificationsController.instance();
const appointmentController = AppointmentController.instance();
const procedureController = ProcedureController.instance();
const authController = AuthController.instance();
const userController = UserController.instance();
const headquarterController = HeadquarterController.instance();


router.route("/healthcheck").get((req, res) => systemController.getHealth(req, res));
router.route("/doctors").get(verificarToken, (req, res, next) => doctorController.getDoctors(req, res, next));
router.route("/doctors/:id").get(verificarToken, (req, res, next) => doctorController.getDoctor(req, res, next));
router.route("/doctors/availabilities").post(verificarToken, (req, res, next) => { doctorController.postAvailability(req, res, next) });
router.route("/doctors/availabilities/:availabilityWeekDay/:availabilityStartTime").patch(verificarToken, (req, res, next) => doctorController.patchAvailability(req, res, next));
router.route("/doctors/availabilities/:availabilityWeekDay/:availabilityStartTime").delete(verificarToken, (req, res, next) => doctorController.deleteAvailability(req, res, next));

router.route("/appointments").get(verificarToken, (req, res, next) => appointmentController.getAppointments(req, res, next));
router.route("/slots").get(verificarToken, (req, res, next) => appointmentController.getAvailableAppointments(req, res, next));
router.route("/appointments").post(verificarToken, (req, res, next) => appointmentController.postAppointment(req, res, next))
router.route("/appointments/:appointmentId").get(verificarToken, (req, res, next) => appointmentController.getAppointment(req, res, next));
router.route("/appointments/:appointmentId").patch(verificarToken, (req, res, next) => appointmentController.patchAppointment(req, res, next));
router.route("/appointments/:appointmentId").delete(verificarToken, (req, res, next) => appointmentController.deleteAppointment(req, res, next))

router.route("/procedures").get(verificarToken, (req, res, next) => procedureController.getProcedures(req, res, next));
router.route("/procedures/:code").get(verificarToken, (req, res, next) => procedureController.getProcedure(req, res, next));
router.route("/procedures").post(verificarToken, (req, res, next) => procedureController.postProcedure(req, res, next));
router.route("/procedures/:code").patch(verificarToken, (req, res, next) => procedureController.patchProcedure(req, res, next));
router.route("/procedures/:code").delete(verificarToken, (req, res, next) => procedureController.deleteProcedure(req, res, next));

router.route("/notifications").get(verificarToken, (req, res, next) => notificationsController.getNotifications(req, res, next));
router.route("/notifications").patch(verificarToken, (req, res, next) => notificationsController.patchNotifications(req, res, next));

router.route("/login").post((req, res, next) => authController.login(req, res, next));
router.route("/perfil").get(verificarToken, (req, res, next) => userController.getProfile(req, res, next));

router.route("/headquarters").get(verificarToken, (req, res, next) => headquarterController.getHeadquarters(req, res, next));

module.exports = router