import express from "express";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/cart-items
 * @desc    Lấy danh sách tất cả CartItem (ADMIN)
 * @access  ADMIN
 */
router.get("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const items = await CartItem.find()
      .populate("cartId", "accountId")
      .populate("bookId", "title price");
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/cart-items/:id
 * @desc    Lấy chi tiết CartItem
 * @access  Owner hoặc ADMIN
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const item = await CartItem.findById(req.params.id)
      .populate("cartId", "accountId")
      .populate("bookId", "title price");
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy item" });

    // Kiểm tra quyền
    if (
      req.user.role !== "ADMIN" &&
      item.cartId.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/cart-items
 * @desc    Thêm sản phẩm vào giỏ
 * @access  USER
 */
router.post("/", verifyToken, requireRole(["USER"]), async (req, res) => {
  try {
    const { cartId, bookId, quantity, price } = req.body;

    // Kiểm tra quyền: chỉ được thêm vào giỏ của chính mình
    const cart = await Cart.findById(cartId);
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Giỏ không tồn tại" });
    if (cart.accountId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    const newItem = new CartItem({ cartId, bookId, quantity, price });
    await newItem.save();
    res.status(201).json({
      success: true,
      message: "Thêm sản phẩm thành công",
      data: newItem,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể thêm sản phẩm",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/cart-items/:id
 * @desc    Cập nhật CartItem (số lượng hoặc giá)
 * @access  Owner hoặc ADMIN
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const item = await CartItem.findById(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy item" });

    const cart = await Cart.findById(item.cartId);
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Giỏ không tồn tại" });

    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    const updatedItem = await CartItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedItem,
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
 * @route   DELETE /api/cart-items/:id
 * @desc    Xóa CartItem
 * @access  Owner hoặc ADMIN
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const item = await CartItem.findById(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy item" });

    const cart = await Cart.findById(item.cartId);
    if (!cart)
      return res
        .status(404)
        .json({ success: false, message: "Giỏ không tồn tại" });

    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    await CartItem.findByIdAndDelete(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Xóa sản phẩm khỏi giỏ thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
