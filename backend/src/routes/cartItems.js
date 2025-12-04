import express from "express";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
// import logService from "../services/logService.js"; // Tạm tắt logService để tránh lỗi phụ

const router = express.Router();

/**
 * @route   GET /api/cart-items
 * @desc    Lấy danh sách CartItem của user hiện tại
 * @access  Phụ thuộc permission "read" của resource "cartItems"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      // Kiểm tra nếu user có quyền admin_panel read để lấy tất cả cart items
      const hasAdminAccess =
        req.user.role.permissions?.find((p) => p.resource === "admin_panel")
          ?.read || false;

      let items;
      
      if (hasAdminAccess) {
        // Admin: Lấy tất cả cart items
        items = await CartItem.find()
          .populate("cartId", "accountId")
          .populate("bookId", "title price coverImageUrl");
      } else {
        // User thường: Chỉ lấy cart items của chính mình
        // Tìm cart của user hiện tại
        const userCart = await Cart.findOne({ accountId: req.user._id });
        
        if (!userCart) {
          // Nếu chưa có cart, trả về mảng rỗng
          return res.status(200).json({ 
            success: true, 
            count: 0, 
            data: [] 
          });
        }

        // Lấy cart items của cart đó
        items = await CartItem.find({ cartId: userCart._id })
          .populate("cartId", "accountId")
          .populate("bookId", "title price coverImageUrl");
      }

      res.status(200).json({ success: true, count: items.length, data: items });
      await logService.info(
        `User ${req.user.username} xem danh sách CartItem`,
        req.user._id,
        { count: items.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách CartItem`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   GET /api/cart-items/:id
 * @desc    Lấy chi tiết CartItem
 * @access  Owner hoặc dựa trên permission "read"
 */
router.get("/:id", verifyToken, async (req, res) => {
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