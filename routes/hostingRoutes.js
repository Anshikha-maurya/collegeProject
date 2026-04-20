import express from "express";
import { getHostingCalendar } from "../controllers/hostingController.js";
import { hostOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/calendar", protect, hostOnly, getHostingCalendar);

export default router;
