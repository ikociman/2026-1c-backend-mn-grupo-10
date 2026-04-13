import express from "express";
import SystemController from "../controller/SystemController.js";

const router = express.Router();
const systemController = SystemController;

router.route("/health").get((req, res) => systemController.getHealth(req, res));

export default router;