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
        message: "ID sản phẩm hoặc Giỏ hàng không hợp lệ." 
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

// --- API LẤY DANH SÁCH CART ITEMS ---
router.get("/", verifyToken, async (req, res) => {
  try {
    const { cartId, accountId } = req.query;
    
    let items;
    
    // Nếu có cartId trong query, lấy theo cartId
    if (cartId) {
      if (!mongoose.Types.ObjectId.isValid(cartId)) {
        return res.status(400).json({ 
          success: false, 
          message: "Cart ID không hợp lệ" 
        });
      }
      
      // Kiểm tra quyền truy cập
      const cart = await Cart.findById(cartId);
      if (!cart) {
        return res.status(404).json({ 
          success: false, 
          message: "Không tìm thấy giỏ hàng" 
        });
      }
      
      // Nếu không phải admin và không phải chủ giỏ hàng
      const hasAdminAccess = 
        req.user.role?.permissions?.find((p) => p.resource === "admin_panel")?.read || false;
      
      if (!hasAdminAccess && cart.accountId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ 
          success: false, 
          message: "Không đủ quyền truy cập" 
        });
      }
      
      items = await CartItem.find({ cartId })
        .populate("bookId", "title price coverImageUrl");
    } 
    // Nếu có accountId trong query hoặc không có cartId, lấy theo user hiện tại
    else {
      const targetAccountId = accountId || req.user._id;
      
      // Nếu không phải admin và cố truy cập account khác
      const hasAdminAccess = 
        req.user.role?.permissions?.find((p) => p.resource === "admin_panel")?.read || false;
      
      if (!hasAdminAccess && targetAccountId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ 
          success: false, 
          message: "Không đủ quyền truy cập" 
        });
      }
      
      // Tìm cart của user
      const userCart = await Cart.findOne({ accountId: targetAccountId });
      
      if (!userCart) {
        // Nếu chưa có cart, trả về mảng rỗng
        return res.status(200).json({ 
          success: true, 
          count: 0, 
          data: [] 
        });
      }
      
      items = await CartItem.find({ cartId: userCart._id })
        .populate("bookId", "title price coverImageUrl");
    }

    res.status(200).json({ 
      success: true, 
      count: items.length, 
      data: items 
    });
  } catch (err) {
    console.error("Lỗi lấy danh sách cart items:", err);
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

// --- API LẤY CHI TIẾT CART ITEM ---
router.get("/:id", verifyToken, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "ID không hợp lệ" });
    }
    
    const item = await CartItem.findById(req.params.id)
      .populate("cartId", "accountId")
      .populate("bookId", "title price coverImageUrl");
      
    if (!item) {
      return res.status(404).json({ 
        success: false, 
        message: "Không tìm thấy item" 
      });
    }

    // Nếu không phải ADMIN, kiểm tra owner
    const hasAdminAccess = 
      req.user.role?.permissions?.find((p) => p.resource === "admin_panel")?.read || false;
    
    if (!hasAdminAccess) {
      const cart = await Cart.findById(item.cartId);
      if (cart && cart.accountId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ 
          success: false, 
          message: "Không đủ quyền truy cập" 
        });
      }
    }

    res.status(200).json({ success: true, data: item });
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