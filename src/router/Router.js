const express = require('express');
const router = express.Router();

const jwt = require('jsonwebtoken');
const { verificarToken } = require("../middleware/AuthHandler.js");

const SystemController = require("../controller/SystemController.js");
const DoctorController = require("../controller/DoctorController.js");
const NotificationsController = require("../controller/NotificationsController")
const AppointmentController = require("../controller/AppointmentController");
const ProcedureController = require("../controller/ProcedureController.js");

const systemController = SystemController.instance();
const doctorController = DoctorController.instance();
const notificationsController = NotificationsController.instance();
const appointmentController = AppointmentController.instance();
const procedureController = ProcedureController.instance();


router.route("/healthcheck").get((req, res) => systemController.getHealth(req, res));
router.route("/doctors/:id").get((req, res, next) => doctorController.getDoctor(req, res, next));
router.route("/doctors/:doctorId/availabilities").post((req, res, next) => { doctorController.postAvailability(req, res, next) });
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").patch((req, res, next) => doctorController.patchAvailability(req, res, next));
router.route("/doctors/:doctorId/availabilities/:availabilityWeekDay/:availabilityStartTime").delete((req, res, next) => doctorController.deleteAvailability(req, res, next));

router.route("/appointments").get((req, res, next) => appointmentController.getAppointments(req, res, next));
router.route("/appointments/available").get((req, res, next) => appointmentController.getAvailableAppointments(req, res, next));
router.route("/appointments").post((req, res, next) => appointmentController.postAppointment(req, res, next))
router.route("/appointments/:appointmentId").get((req, res, next) => appointmentController.getAppointment(req, res, next));
router.route("/appointments/:appointmentId").patch((req, res, next) => appointmentController.patchAppointment(req, res, next));
router.route("/appointments/:appointmentId").delete((req, res, next) => appointmentController.deleteAppointment(req, res, next))

router.route("/procedures").get((req, res, next) => procedureController.getProcedures(req, res, next));
router.route("/procedures/:code").get((req, res, next) => procedureController.getProcedure(req, res, next));
router.route("/procedures").post((req, res, next) => procedureController.postProcedure(req, res, next));
router.route("/procedures/:code").patch((req, res, next) => procedureController.patchProcedure(req, res, next));
router.route("/procedures/:code").delete((req, res, next) => procedureController.deleteProcedure(req, res, next));

router.route("/notifications").get((req, res, next) => notificationsController.getNotifications(req, res, next));
router.route("/notifications/:notificationId").patch((req, res, next) => notificationsController.patchNotification(req, res, next));

router.route("/login").post((req, res, next) => {
    const { username, password } = req.body;

    if (username === 'admin' && password === '1234') {

        // datos que van dentro del token
        const payload = {
            userId: 1,
            role: 'admin'
        };

        // Firmar el token con la clave secreta y un tiempo de expiración
        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: '1h' // Expira en 1 hora
        });

        // 3. Enviar el token al cliente
        res.json({ message: 'Autenticación exitosa', token });
    } else {
        res.status(401).json({ message: 'Credenciales inválidas' });
    }
});

// ruta de prueba para probar el login
router.route("/perfil").get(verificarToken, (req, res, next) => {
    res.json({
        message: 'Bienvenido a tu perfil protegido',
        userData: req.user
    });
});

module.exports = router