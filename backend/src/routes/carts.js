import express from "express";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/carts
 * @desc    Lấy danh sách tất cả giỏ (ADMIN)
 * @access  ADMIN
 */
router.get("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const carts = await Cart.find().populate("accountId", "username email");
    res.status(200).json({ success: true, count: carts.length, data: carts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/carts/:id
 * @desc    Lấy chi tiết 1 giỏ
 * @access  Owner hoặc ADMIN
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id).populate(
      "accountId",
      "username email"
    );
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy giỏ" });

    // Kiểm tra quyền: ADMIN hoặc chủ giỏ
    if (
      req.user.role !== "ADMIN" &&
      cart.accountId._id.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/carts
 * @desc    Tạo giỏ mới cho user
 * @access  USER
 */
router.post("/", verifyToken, requireRole(["USER"]), async (req, res) => {
  try {
    const existingCart = await Cart.findOne({ accountId: req.user._id });
    if (existingCart) {
      return res
        .status(400)
        .json({ success: false, message: "Người dùng đã có giỏ" });
    }

    const newCart = new Cart({ accountId: req.user._id });
    await newCart.save();
    res
      .status(201)
      .json({ success: true, message: "Tạo giỏ thành công", data: newCart });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo giỏ",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/carts/:id
 * @desc    Cập nhật giỏ (ADMIN hoặc chủ giỏ)
 * @access  USER, ADMIN
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id);
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy giỏ" });

    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    const updatedCart = await Cart.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.status(200).json({
      success: true,
      message: "Cập nhật giỏ thành công",
      data: updatedCart,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
  }
});

/**
 * @route   DELETE /api/carts/:id
 * @desc    Xóa giỏ (ADMIN hoặc chủ giỏ)
 * @access  USER, ADMIN
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id);
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy giỏ" });

    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    await Cart.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
