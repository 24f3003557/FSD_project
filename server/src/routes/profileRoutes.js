import { Router } from "express";
import { getOwnProfile, getPublicProfile, updateProfile } from "../controllers/profileController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.get("/me", requireAuth, getOwnProfile);
router.patch("/me", requireAuth, updateProfile);
router.get("/:id", getPublicProfile);
export default router;
