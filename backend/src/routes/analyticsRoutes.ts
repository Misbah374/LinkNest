import express from "express";
import {getRecentClicks, getOverview, getTrafficTrends} from "../controllers/analyticsController";
import protect from "../middleware/authMiddleware";

const router = express.Router();

router.get("/recent-clicks", protect, getRecentClicks);
router.get("/overview", protect, getOverview);
router.get("/traffic-trends", protect, getTrafficTrends);

export default router;
