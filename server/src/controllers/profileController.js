import mongoose from "mongoose";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import User from "../models/User.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { calculateReputation } from "../utils/reputation.js";
import { validate } from "../utils/validate.js";
import { profileSchema } from "../validators/schemas.js";

async function getReputation(userId) {
  const [rating] = await Review.aggregate([
    { $match: { reviewee: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: null, average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  const [delivery] = await Order.aggregate([
    {
      $match: {
        seller: new mongoose.Types.ObjectId(userId),
        status: "completed"
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        onTime: {
          $sum: { $cond: [{ $lte: ["$deliveredAt", "$dueAt"] }, 1, 0] }
        }
      }
    }
  ]);
  const completedOrders = delivery?.total || 0;
  const averageRating = rating?.average || 0;
  const onTimeRate = completedOrders ? (delivery.onTime / completedOrders) : 0;
  return {
    score: calculateReputation(averageRating, onTimeRate, completedOrders),
    averageRating: Math.round(averageRating * 10) / 10,
    reviewCount: rating?.count || 0,
    completedOrders,
    onTimeRate: Math.round(onTimeRate * 100)
  };
}

export const updateProfile = asyncHandler(async (req, res) => {
  const data = validate(profileSchema, req.body);
  const user = await User.findByIdAndUpdate(req.user.id, { $set: data }, {
    new: true,
    runValidators: true
  });
  res.json({ user });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("Profile not found", 404);
  const reputation = await getReputation(user.id);
  const reviews = await Review.find({ reviewee: user.id })
    .sort({ createdAt: -1 })
    .limit(10)
    .populate("reviewer", "name");
  res.json({ user, reputation, reviews });
});

export const getOwnProfile = asyncHandler(async (req, res) => {
  res.json({ user: req.user, reputation: await getReputation(req.user.id) });
});
