import Gig from "../models/Gig.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { validate } from "../utils/validate.js";
import { deliverySchema, orderSchema, reviewSchema } from "../validators/schemas.js";

function assertParticipant(order, userId) {
  const isParticipant = [order.buyer.toString(), order.seller.toString()].includes(userId);
  if (!isParticipant) throw new AppError("You do not have access to this order", 403);
}

export const createOrder = asyncHandler(async (req, res) => {
  const data = validate(orderSchema, req.body);
  const gig = await Gig.findOne({ _id: req.params.gigId, status: "active" });
  if (!gig) throw new AppError("Gig is not available", 404);
  if (gig.seller.toString() === req.user.id) throw new AppError("You cannot order your own gig", 400);
  if (data.transactionMode === "paid" && !["paid", "both"].includes(gig.transactionMode)) {
    throw new AppError("This gig is not available as a paid service", 400);
  }
  if (data.transactionMode === "swap" && !["swap", "both"].includes(gig.transactionMode)) {
    throw new AppError("This gig is not available for a skill swap", 400);
  }
  if (data.transactionMode === "swap" && !data.swapDescription) {
    throw new AppError("Describe what skill you can offer in exchange", 400);
  }

  const dueAt = new Date(Date.now() + gig.deliveryDays * 24 * 60 * 60 * 1000);
  const order = await Order.create({
    buyer: req.user.id,
    seller: gig.seller,
    gig: gig.id,
    transactionMode: data.transactionMode,
    agreedPricePaise: data.transactionMode === "paid" ? gig.pricePaise : null,
    swapDescription: data.transactionMode === "swap" ? data.swapDescription : "",
    requirements: data.requirements,
    dueAt
  });
  res.status(201).json({ order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    $or: [{ buyer: req.user.id }, { seller: req.user.id }]
  })
    .sort({ createdAt: -1 })
    .populate("buyer", "name")
    .populate("seller", "name")
    .populate("gig", "title");
  const reviews = await Review.find({
    reviewer: req.user.id,
    order: { $in: orders.map((order) => order.id) }
  }).select("order");
  const reviewedOrderIds = new Set(reviews.map((review) => review.order.toString()));
  res.json({
    orders: orders.map((order) => ({
      ...order.toObject(),
      reviewedByMe: reviewedOrderIds.has(order.id)
    }))
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("buyer", "name")
    .populate("seller", "name")
    .populate("gig", "title");
  if (!order) throw new AppError("Order not found", 404);
  assertParticipant(order, req.user.id);
  res.json({ order });
});

export const acceptOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.seller.toString() !== req.user.id) throw new AppError("Only the seller can accept this order", 403);
  if (order.status !== "requested") throw new AppError("Only requested orders can be accepted", 400);
  order.status = "accepted";
  await order.save();
  res.json({ order });
});

export const deliverOrder = asyncHandler(async (req, res) => {
  const data = validate(deliverySchema, req.body);
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.seller.toString() !== req.user.id) throw new AppError("Only the seller can deliver this order", 403);
  if (!["accepted", "in_progress"].includes(order.status)) {
    throw new AppError("This order cannot be delivered in its current state", 400);
  }
  order.status = "delivered";
  order.delivery = data.delivery;
  order.deliveredAt = new Date();
  await order.save();
  res.json({ order });
});

export const completeOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.buyer.toString() !== req.user.id) throw new AppError("Only the buyer can complete this order", 403);
  if (order.status !== "delivered") throw new AppError("Only delivered orders can be completed", 400);
  order.status = "completed";
  order.completedAt = new Date();
  await order.save();
  res.json({ order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  assertParticipant(order, req.user.id);
  if (order.status !== "requested") throw new AppError("Only requested orders can be cancelled", 400);
  order.status = "cancelled";
  await order.save();
  res.json({ order });
});

export const createReview = asyncHandler(async (req, res) => {
  const data = validate(reviewSchema, req.body);
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  if (order.buyer.toString() !== req.user.id) throw new AppError("Only the buyer can review this order", 403);
  if (order.status !== "completed") throw new AppError("Complete the order before leaving a review", 400);
  const existing = await Review.exists({ order: order.id, reviewer: req.user.id });
  if (existing) throw new AppError("You have already reviewed this order", 409);

  const review = await Review.create({
    ...data,
    order: order.id,
    reviewer: req.user.id,
    reviewee: order.seller
  });
  res.status(201).json({ review });
});
