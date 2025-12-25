import express from "express";
import { saveRoute, getRouteStats } from "../controllers/routeController.js";

const router = express.Router();

router.post("/save", saveRoute);
router.get("/stats", getRouteStats);

export default router;
