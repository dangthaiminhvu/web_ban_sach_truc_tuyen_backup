import express from "express";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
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

/**
 * @route   POST /api/carts
 * @desc    Tạo giỏ mới cho user
 * @access  Phụ thuộc permission "create"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("carts", "create"),
  async (req, res) => {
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
      await logService.info(
        `User ${req.user.username} tạo giỏ ${newCart._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo giỏ",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo giỏ`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/carts/:id
 * @desc    Cập nhật giỏ
 * @access  Owner hoặc dựa trên permission "update"
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("carts", "update"),
  async (req, res) => {
    try {
      console.log("DEBUG role:", req.user.role);

      const cart = await Cart.findById(req.params.id);
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

      if (
        req.user.role.name !== "ADMIN" &&
        cart.accountId.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      // Kiểm tra permission update nếu không phải owner
      if (req.user.role.name !== "ADMIN") {
        const canUpdate = req.user.role.permissions.find(
          (p) => p.resource === "carts"
        )?.update;
        if (!canUpdate)
          return res
            .status(403)
            .json({ success: false, message: "Không đủ quyền cập nhật" });
      }

      const updatedCart = await Cart.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
        }
      );
      res.status(200).json({
        success: true,
        message: "Cập nhật giỏ thành công",
        data: updatedCart,
      });
      await logService.info(
        `User ${req.user.username} cập nhật giỏ ${req.params.id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/carts/:id
 * @desc    Xóa giỏ
 * @access  Owner hoặc dựa trên permission "delete"
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("carts", "delete"),
  async (req, res) => {
    try {
      const cart = await Cart.findById(req.params.id);
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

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

      await Cart.findByIdAndDelete(req.params.id);
      res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
      await logService.info(
        `User ${req.user.username} xóa giỏ ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
