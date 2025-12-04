import express from "express";
import Cart from "../models/Cart.js";
import CartItem from "../models/CartItem.js";
import Book from "../models/Book.js"; // Import model Book
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/carts
 * @desc    Lấy giỏ hàng của user hiện tại (hoặc tất cả nếu là admin)
 * @access  Phụ thuộc permission "read" của resource "carts"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      // Kiểm tra nếu user có quyền admin_panel read để lấy tất cả carts
      const hasAdminAccess =
        req.user.role.permissions?.find((p) => p.resource === "admin_panel")
          ?.read || false;

      let carts;
      if (hasAdminAccess) {
        // Admin: Lấy tất cả carts
        carts = await Cart.find().populate("accountId", "username email");
      } else {
        // User: Chỉ lấy cart của chính mình
        const userCart = await Cart.findOne({ accountId: req.user._id })
          .populate("accountId", "username email");
        carts = userCart ? [userCart] : [];
      }

      res.status(200).json({ success: true, count: carts.length, data: carts });
      await logService.info(
        `User ${req.user.username} xem danh sách giỏ`,
        req.user._id,
        { count: carts.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem giỏ hàng`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/carts/:id
 * @desc    Lấy chi tiết 1 giỏ
 * @access  Owner hoặc dựa trên permission "read"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      const cart = await Cart.findById(req.params.id).populate(
        "accountId",
        "username email"
      );
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

      // Nếu không phải ADMIN, chỉ owner mới truy cập
      if (
        req.user.role.name !== "ADMIN" &&
        cart.accountId._id.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      res.status(200).json({ success: true, data: cart });
      await logService.info(
        `User ${req.user.username} xem chi tiết giỏ ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

// --- CÁC ROUTE KHÁC GIỮ NGUYÊN ---
router.post("/", verifyToken, async (req, res) => {
  try {
    const existingCart = await Cart.findOne({ accountId: req.user._id });
    if (existingCart) {
      return res.status(200).json({ success: true, message: "Đã có giỏ", data: existingCart });
    }
    const newCart = new Cart({ accountId: req.user._id });
    await newCart.save();
    res.status(201).json({ success: true, message: "Tạo giỏ thành công", data: newCart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put("/:id", verifyToken, checkPermission("carts", "update"), async (req, res) => {
  try {
    const updatedCart = await Cart.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: updatedCart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.delete("/:id", verifyToken, checkPermission("carts", "delete"), async (req, res) => {
  try {
    await Cart.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;