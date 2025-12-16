import mongoose from "mongoose";

const OrderDetailSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
    },
    productTitle: { type: String, required: true }, // Lưu tên sách lúc mua
    productImage: { type: String }, // Lưu ảnh bìa lúc mua
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("OrderDetail", OrderDetailSchema);
