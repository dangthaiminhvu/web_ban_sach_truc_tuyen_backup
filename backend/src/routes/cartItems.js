import express from "express";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/cart-items
 * @desc    Lấy danh sách tất cả CartItem
 * @access  Phụ thuộc permission "read" của resource "cartItems"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("cartItems", "read"),
  async (req, res) => {
    try {
      const items = await CartItem.find()
        .populate("cartId", "accountId")
        .populate("bookId", "title price");
      res.status(200).json({ success: true, count: items.length, data: items });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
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
      .populate("bookId", "title price");
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy item" });

    // Nếu không phải ADMIN, kiểm tra owner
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
 * @access  Phụ thuộc permission "create" của resource "cartItems"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("cartItems", "create"),
  async (req, res) => {
    try {
      const { cartId, bookId, quantity, price } = req.body;

      const cart = await Cart.findById(cartId);
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Giỏ không tồn tại" });

      // Chỉ được thêm vào giỏ của chính mình nếu không phải ADMIN
      if (
        req.user.role !== "ADMIN" &&
        cart.accountId.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      const newItem = new CartItem({ cartId, bookId, quantity, price });
      await newItem.save();
      res
        .status(201)
        .json({
          success: true,
          message: "Thêm sản phẩm thành công",
          data: newItem,
        });
    } catch (err) {
      res
        .status(400)
        .json({
          success: false,
          message: "Không thể thêm sản phẩm",
          error: err.message,
        });
    }
  }
);

/**
 * @route   PUT /api/cart-items/:id
 * @desc    Cập nhật CartItem
 * @access  Owner hoặc dựa trên permission "update"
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

    // Nếu không có quyền update (ADMIN hoặc owner)
    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Kiểm tra permission "update" nếu không phải owner
    if (req.user.role !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "cartItems"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedItem = await CartItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res
      .status(200)
      .json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedItem,
      });
  } catch (err) {
    res
      .status(400)
      .json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
  }
});

/**
 * @route   DELETE /api/cart-items/:id
 * @desc    Xóa CartItem
 * @access  Owner hoặc dựa trên permission "delete"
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

    // Kiểm tra quyền
    if (
      req.user.role !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "cartItems"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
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
