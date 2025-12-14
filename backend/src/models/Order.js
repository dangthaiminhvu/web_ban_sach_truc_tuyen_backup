import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    orderDate: { type: Date, default: Date.now },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELED"],
      default: "PENDING",
    },
    shippingAddress: String,
    paymentMethod: {
      type: String,
      enum: ["CASH", "CREDIT_CARD", "BANK_TRANSFER"],
      default: "CASH",
    },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

OrderSchema.pre(/^find/, function (next) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

export default mongoose.model("Order", OrderSchema);
