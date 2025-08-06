import HealthCheck from "../controllers/healthCheckControllers.js";
import { Router } from "express";

const router=Router()

router.route("/").get(HealthCheck)

export default router