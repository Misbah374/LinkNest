import express from "express";
import { createLink, getLinksByCategory, deleteLink, checkAllLinksHealth } from "../controllers/linkController";
import protect from "../middleware/authMiddleware";

const router = express.Router();

router.post("/", protect, createLink);
router.post("/check-health", protect, checkAllLinksHealth);
router.delete("/:id", protect, deleteLink);
router.get("/:categoryId", protect, getLinksByCategory);

export default router;