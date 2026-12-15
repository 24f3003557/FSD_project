import Gig from "../models/Gig.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import { asyncHandler } from "../utils/errors.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const [gigs, orders, recentOrders] = await Promise.all([
    Gig.find({ seller: userId, status: { $ne: "archived" } }).sort({ createdAt: -1 }),
    Order.find({ $or: [{ buyer: userId }, { seller: userId }] })
      .populate("buyer", "name")
      .populate("seller", "name")
      .populate("gig", "title")
      .sort({ createdAt: -1 }),
    Order.find({ $or: [{ buyer: userId }, { seller: userId }] })
      .sort({ createdAt: -1 })
      .limit(5)
  ]);
  const counts = orders.reduce((result, order) => {
    result[order.status] = (result[order.status] || 0) + 1;
    return result;
  }, {});
  const reviews = await Review.find({
    reviewer: userId,
    order: { $in: orders.map((order) => order.id) }
  }).select("order");
  const reviewedOrderIds = new Set(reviews.map((review) => review.order.toString()));
  res.json({
    gigs,
    orders: orders.map((order) => ({
      ...order.toObject(),
      reviewedByMe: reviewedOrderIds.has(order.id)
    })),
    recentOrders,
    counts
  });
});
