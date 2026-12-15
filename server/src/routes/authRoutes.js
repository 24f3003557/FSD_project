import { rateLimit } from "express-rate-limit";
import { Router } from "express";
import { currentUser, login, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 });
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", requireAuth, currentUser);
export default router;
