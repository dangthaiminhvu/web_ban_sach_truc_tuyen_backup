import express from "express";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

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
    await logService.error(
      `Lỗi khi User ${req.user?.username} xem chi tiết CartItem ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

/**
 * @route   POST /api/cart-items
 * @desc    Thêm sản phẩm vào giỏ
 * @access  Phụ thuộc permission "create" của resource "carts"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("carts", "create"),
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
        req.user.role.name !== "ADMIN" &&
        cart.accountId.toString() !== req.user._id.toString()
      ) {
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
      await logService.info(
        `User ${req.user.username} thêm CartItem ${newItem._id}`,
        req.user._id,
        { cartId, bookId, quantity }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể thêm sản phẩm",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} thêm CartItem`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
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
      req.user.role.name !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Kiểm tra permission "update" nếu không phải owner
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "carts"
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
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedItem,
    });
    await logService.info(
      `User ${req.user.username} cập nhật CartItem ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật CartItem ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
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
      req.user.role.name !== "ADMIN" &&
      cart.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role.name !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "carts"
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
    await logService.info(
      `User ${req.user.username} xóa CartItem ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa CartItem ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
