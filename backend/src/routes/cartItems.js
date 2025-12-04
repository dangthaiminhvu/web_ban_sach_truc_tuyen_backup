import express from "express";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
// import logService from "../services/logService.js"; // Tạm tắt logService để tránh lỗi phụ

const router = express.Router();

// --- API THÊM SẢN PHẨM (POST) ---
router.post("/", verifyToken, async (req, res) => {
  console.log("👉 [DEBUG] Đã nhận request thêm giỏ hàng:", req.body); // Log để check

  try {
    const { cartId, bookId, quantity, price } = req.body;

    // 1. Validate dữ liệu cơ bản
    if (!cartId || !bookId || !quantity || price === undefined) {
      console.log("❌ Thiếu dữ liệu đầu vào");
      return res.status(400).json({ success: false, message: "Thiếu dữ liệu (cartId, bookId, quantity, price)" });
    }

    // 2. Kiểm tra giỏ hàng có tồn tại không
    const cart = await Cart.findById(cartId);
    if (!cart) {
      console.log("❌ Không tìm thấy giỏ hàng ID:", cartId);
      return res.status(404).json({ success: false, message: "Giỏ hàng không tồn tại" });
    }

    // 3. Logic thêm hoặc cập nhật số lượng
    const existingItem = await CartItem.findOne({ cartId, bookId });
    
    if (existingItem) {
      console.log("🔄 Sản phẩm đã có, đang cập nhật số lượng...");
      existingItem.quantity += quantity;
      await existingItem.save();
      return res.status(200).json({ success: true, message: "Đã cập nhật số lượng", data: existingItem });
    }

    console.log("✅ Đang tạo item mới...");
    const newItem = new CartItem({
      cartId,
      bookId,
      quantity,
      price
    });
    
    await newItem.save();
    console.log("✅ Thêm thành công:", newItem._id);

    return res.status(201).json({ success: true, message: "Thêm thành công", data: newItem });

  } catch (err) {
    console.error("❌ LỖI SERVER (POST cart-items):", err);
    return res.status(500).json({ success: false, message: "Lỗi server: " + err.message });
  }
});

// --- API LẤY DANH SÁCH (GET) ---
router.get("/", verifyToken, async (req, res) => {
  try {
    const items = await CartItem.find().populate("bookId", "title price");
    res.status(200).json({ success: true, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- API SỬA SỐ LƯỢNG (PUT) ---
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const updatedItem = await CartItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, message: "Updated", data: updatedItem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// --- API XÓA (DELETE) ---
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    await CartItem.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;