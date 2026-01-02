import mongoose from "mongoose";

const OrderSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },

    orderDate: { type: Date, default: Date.now },

    subTotal: { type: Number, required: true, set: (v) => Math.round(v) }, // Tổng tiền hàng (chưa trừ voucher)
    discountAmount: { type: Number, default: 0, set: (v) => Math.round(v) }, // Số tiền được giảm
    voucherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Voucher",
      default: null,
    }, // Voucher đã dùng

    receiverName: { type: String }, // Tên người nhận hàng
    receiverPhone: { type: String }, // SĐT người nhận hàng

    totalAmount: { type: Number, required: true, set: (v) => Math.round(v) }, // Tổng tiền THANH TOÁN (sau khi trừ voucher)

    status: {
      type: String,
      enum: ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELED"],
      default: "PENDING",
    },
    shippingAddress: String,
    paymentMethod: {
      type: String,
      enum: ["CASH", "BANK_TRANSFER"],
      default: "CASH",
    },
    shippingMethodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ShippingMethod",
    },

    note: { type: String },
    shippingFee: { type: Number, default: 0, set: (v) => Math.round(v) },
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
