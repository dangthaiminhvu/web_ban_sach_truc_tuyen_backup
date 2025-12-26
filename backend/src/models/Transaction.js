import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    amount: { type: Number, required: true }, // Số tiền thực tế ngân hàng nhận được
    content: { type: String }, // Nội dung chuyển khoản gốc từ SePay
    transferDate: { type: Date, default: Date.now }, // Ngày bank nhận tiền
    gateway: { type: String, default: "SePay" }, // Cổng thanh toán
    // Lưu mã giao dịch của ngân hàng để tránh trùng lặp (nếu SePay có gửi)
    transactionReference: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

export default mongoose.model("Transaction", TransactionSchema);
