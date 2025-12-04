import mongoose from "mongoose";

const CartItemSchema = new mongoose.Schema(
  {
    cartId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Cart",
      required: true,
    },
    bookId: {
      type: mongoose.Schema.Types.ObjectId, // Chỉ nhận ObjectId chuẩn
      ref: "Book",
      required: true,
    },
    quantity: { type: Number, required: true, default: 1 },
    price: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("CartItem", CartItemSchema);