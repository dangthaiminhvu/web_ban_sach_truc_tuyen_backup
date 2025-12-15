import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    customer: {
      id: {
        type: String,
        required: false,
      },
      name: {
        type: String,
        required: false,
      },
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
  },
  { timestamps: true }
);

export default mongoose.model("Order", OrderSchema);
