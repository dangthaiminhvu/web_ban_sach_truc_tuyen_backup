import express from "express";
import mongoose from "mongoose"; // Cần import để check ID
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
// import logService from "../services/logService.js"; // Tạm tắt logService để tránh lỗi phụ

const router = express.Router();

// --- API THÊM SẢN PHẨM ---
router.post("/", verifyToken, async (req, res) => {
  try {
    const { cartId, bookId, quantity, price } = req.body;

    // 1. Kiểm tra kỹ định dạng ID (Để tránh lỗi CastError sập server)
    if (!mongoose.Types.ObjectId.isValid(cartId) || !mongoose.Types.ObjectId.isValid(bookId)) {
      return res.status(400).json({ 
        success: false, 
        message: "ID sản phẩm hoặc Giỏ hàng không hợp lệ (Không hỗ trợ dữ liệu mẫu ID ngắn)." 
      });
    }

    // 2. Tìm giỏ hàng
    const cart = await Cart.findById(cartId);
    if (!cart) return res.status(404).json({ success: false, message: "Giỏ không tồn tại" });

    // 3. Logic thêm/update
    const existingItem = await CartItem.findOne({ cartId, bookId });
    
    if (existingItem) {
      existingItem.quantity += quantity;
      await existingItem.save();
      return res.status(200).json({ success: true, message: "Đã cập nhật số lượng", data: existingItem });
    }

    const newItem = new CartItem({ cartId, bookId, quantity, price });
    await newItem.save();

    res.status(201).json({ success: true, message: "Thêm thành công", data: newItem });

  } catch (err) {
    console.error("Lỗi thêm cartItem:", err);
    res.status(500).json({ success: false, message: "Lỗi server: " + err.message });
  }
});

// --- CÁC API KHÁC (GET/PUT/DELETE) ---
router.get("/", verifyToken, async (req, res) => {
  try {
    const item = await CartItem.findById(req.params.id)
      .populate("cartId", "accountId")
      .populate("bookId", "title price coverImageUrl");
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy item" });

    // Nếu không phải ADMIN, kiểm tra owner
    if (
      req.user.role.name !== "ADMIN" &&
      item.cartId.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({ success: true, data: item });
    await logService.info(
      `User ${req.user.username} xem chi tiết CartItem ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


router.put("/:id", verifyToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: "ID không hợp lệ" });
    }
    const updatedItem = await CartItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, message: "Updated", data: updatedItem });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ success: false, message: "ID không hợp lệ" });
    }
    await CartItem.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;