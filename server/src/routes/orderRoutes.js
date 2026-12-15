import { Router } from "express";
import {
  acceptOrder, cancelOrder, completeOrder, createReview, deliverOrder, getOrder, listOrders
} from "../controllers/orderController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);
router.get("/", listOrders);
router.get("/:id", getOrder);
router.post("/:id/accept", acceptOrder);
router.post("/:id/deliver", deliverOrder);
router.post("/:id/complete", completeOrder);
router.post("/:id/cancel", cancelOrder);
router.post("/:id/reviews", createReview);
export default router;
