import mongoose from "mongoose";

const VoucherSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    description: String,
    discountType: {
      type: String,
      enum: ["PERCENTAGE", "FIXED_AMOUNT"],
      required: true,
    },
    discountValue: { type: Number, required: true },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscount: Number,
    startDate: Date,
    endDate: Date,
    quantity: Number,
    status: {
      type: String,
      enum: ["ACTIVE", "EXPIRED", "DELETED"],
      default: "ACTIVE",
    },
    usageLimit: Number,
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Voucher", VoucherSchema);
