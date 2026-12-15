import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    gig: { type: mongoose.Schema.Types.ObjectId, ref: "Gig", required: true },
    transactionMode: { type: String, enum: ["paid", "swap"], required: true },
    agreedPricePaise: { type: Number, min: 100, default: null },
    swapDescription: { type: String, trim: true, maxlength: 500, default: "" },
    requirements: { type: String, trim: true, maxlength: 2000, default: "" },
    status: {
      type: String,
      enum: ["requested", "accepted", "in_progress", "delivered", "completed", "cancelled"],
      default: "requested",
      index: true
    },
    dueAt: { type: Date, required: true },
    delivery: { type: String, trim: true, maxlength: 3000, default: "" },
    deliveredAt: { type: Date, default: null },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

orderSchema.index({ buyer: 1, status: 1, createdAt: -1 });
orderSchema.index({ seller: 1, status: 1, createdAt: -1 });

export default mongoose.model("Order", orderSchema);
