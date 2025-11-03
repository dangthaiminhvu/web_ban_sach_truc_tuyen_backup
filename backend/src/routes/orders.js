import express from "express";
import Order from "../models/Order.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách tất cả đơn hàng
 * @access  ADMIN và USER (người dùng chỉ xem được đơn hàng của họ)
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    let orders;
    if (req.user.role === "ADMIN") {
      orders = await Order.find().populate(
        "accountId",
        "username email firstName lastName"
      );
    } else {
      orders = await Order.find({ accountId: req.user._id }).populate(
        "accountId",
        "username email firstName lastName"
      );
    }
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/orders/:id
 * @desc    Lấy chi tiết một đơn hàng
 * @access  ADMIN và USER (người dùng chỉ xem được chi tiết đơn hàng của họ)
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "accountId",
      "username email firstName lastName"
    );
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });

    if (
      req.user.role !== "ADMIN" &&
      !order.accountId._id.equals(req.user._id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Không đủ quyền truy cập đơn hàng này",
      });
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/orders
 * @desc    Tạo mới đơn hàng
 * @access  USER và ADMIN
 */
router.post(
  "/",
  verifyToken,
  requireRole(["USER", "ADMIN"]),
  async (req, res) => {
    try {
      const newOrder = new Order({
        ...req.body,
        accountId: req.user._id,
      });
      await newOrder.save();
      res.status(201).json({
        success: true,
        message: "Tạo đơn hàng thành công",
        data: newOrder,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo đơn hàng",
        error: err.message,
      });
    }
  }
);

/**
 * @route   PUT /api/orders/:id
 * @desc    Cập nhật đơn hàng
 * @access  ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedOrder)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedOrder,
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
 * @route   DELETE /api/orders/:id
 * @desc    Xóa đơn hàng
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });
    res.status(200).json({ success: true, message: "Xóa đơn hàng thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
