import Gig from "../models/Gig.js";
import User from "../models/User.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { validate } from "../utils/validate.js";
import { gigSchema } from "../validators/schemas.js";

function getGigData(body) {
  return validate(gigSchema, body);
}

export const getMarketplaceStats = asyncHandler(async (_req, res) => {
  const [students, gigs] = await Promise.all([
    User.countDocuments({ role: { $in: ["student", "freelancer"] } }),
    Gig.countDocuments({ status: "active" })
  ]);
  res.json({ students, gigs });
});

export const listGigs = asyncHandler(async (req, res) => {
  const {
    q, category, mode, minPrice, maxPrice, deliveryDays, page = "1", limit = "12"
  } = req.query;
  const numericFilters = { minPrice, maxPrice, deliveryDays, page, limit };
  for (const [key, value] of Object.entries(numericFilters)) {
    if (value !== undefined && (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)))) {
      throw new AppError(`${key} must be a whole number`, 400);
    }
  }
  if (mode && !["paid", "swap"].includes(mode)) throw new AppError("mode must be paid or swap", 400);
  if (q && String(q).length > 100) throw new AppError("Search text must be 100 characters or fewer", 400);
  if (category && String(category).length > 40) throw new AppError("Category is too long", 400);
  if (Number(minPrice) > Number(maxPrice) && maxPrice !== undefined) {
    throw new AppError("minPrice cannot be greater than maxPrice", 400);
  }
  const filters = { status: "active" };
  if (category) filters.category = category;
  if (mode === "paid") filters.transactionMode = { $in: ["paid", "both"] };
  if (mode === "swap") filters.transactionMode = { $in: ["swap", "both"] };
  if (deliveryDays) filters.deliveryDays = { $lte: Number(deliveryDays) };
  if (minPrice || maxPrice) {
    filters.pricePaise = {};
    if (minPrice) filters.pricePaise.$gte = Number(minPrice);
    if (maxPrice) filters.pricePaise.$lte = Number(maxPrice);
  }
  if (q) {
    const escaped = String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filters.$or = [
      { title: { $regex: escaped, $options: "i" } },
      { description: { $regex: escaped, $options: "i" } },
      { tags: { $regex: escaped, $options: "i" } }
    ];
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(30, Math.max(1, Number(limit) || 12));
  const [gigs, total] = await Promise.all([
    Gig.find(filters)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .populate("seller", "name collegeName role"),
    Gig.countDocuments(filters)
  ]);
  res.json({ gigs, page: pageNumber, pages: Math.ceil(total / pageSize), total });
});

export const getGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findOne({ _id: req.params.id, status: { $ne: "archived" } })
    .populate("seller", "name collegeName bio skills");
  if (!gig) throw new AppError("Gig not found", 404);
  res.json({ gig });
});

export const createGig = asyncHandler(async (req, res) => {
  const data = getGigData(req.body);
  const gig = await Gig.create({ ...data, seller: req.user.id });
  res.status(201).json({ gig });
});

export const updateGig = asyncHandler(async (req, res) => {
  const data = getGigData(req.body);
  const gig = await Gig.findById(req.params.id);
  if (!gig) throw new AppError("Gig not found", 404);
  if (gig.seller.toString() !== req.user.id && req.user.role !== "admin") {
    throw new AppError("You can only edit your own gigs", 403);
  }
  Object.assign(gig, data);
  await gig.save();
  res.json({ gig });
});

export const archiveGig = asyncHandler(async (req, res) => {
  const gig = await Gig.findById(req.params.id);
  if (!gig) throw new AppError("Gig not found", 404);
  if (gig.seller.toString() !== req.user.id && req.user.role !== "admin") {
    throw new AppError("You can only archive your own gigs", 403);
  }
  gig.status = "archived";
  await gig.save();
  res.json({ message: "Gig archived" });
});

export const listMyGigs = asyncHandler(async (req, res) => {
  const gigs = await Gig.find({ seller: req.user.id, status: { $ne: "archived" } })
    .sort({ createdAt: -1 });
  res.json({ gigs });
});
