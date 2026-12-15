import { Router } from "express";
import { archiveGig, createGig, getGig, getMarketplaceStats, listGigs, listMyGigs, updateGig } from "../controllers/gigController.js";
import { createOrder } from "../controllers/orderController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
router.get("/", listGigs);
router.get("/stats", getMarketplaceStats);
router.get("/mine", requireAuth, listMyGigs);
router.post("/", requireAuth, requireRole("freelancer", "admin"), createGig);
router.get("/:id", getGig);
router.patch("/:id", requireAuth, requireRole("freelancer", "admin"), updateGig);
router.delete("/:id", requireAuth, requireRole("freelancer", "admin"), archiveGig);
router.post("/:gigId/orders", requireAuth, createOrder);
export default router;
