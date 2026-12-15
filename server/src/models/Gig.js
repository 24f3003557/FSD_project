import mongoose from "mongoose";

const gigSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    category: { type: String, required: true, trim: true, maxlength: 40 },
    tags: { type: [String], default: [] },
    transactionMode: { type: String, enum: ["paid", "swap", "both"], default: "paid" },
    pricePaise: { type: Number, min: 100, default: null },
    swapDescription: { type: String, trim: true, maxlength: 500, default: "" },
    deliveryDays: { type: Number, required: true, min: 1, max: 60 },
    status: { type: String, enum: ["active", "paused", "archived"], default: "active", index: true }
  },
  { timestamps: true }
);

gigSchema.index({ title: "text", description: "text", tags: "text" });
gigSchema.index({ status: 1, category: 1, pricePaise: 1 });

export default mongoose.model("Gig", gigSchema);
