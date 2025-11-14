import express from "express";
import Order from "../models/Order.js";
import OrderDetail from "../models/OrderDetail.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách đơn hàng
 * @access  Phụ thuộc permission "read" của resource "orders"
 *          USER chỉ xem đơn của họ
 */
router.get(
  "/",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const query =
        req.user.role === "ADMIN" ? {} : { accountId: req.user._id };

      const orders = await Order.find(query)
        .populate("accountId", "username email firstName lastName")
        .lean();

      for (const order of orders) {
        const details = await OrderDetail.find({ orderId: order._id })
          .populate("bookId", "title price")
          .lean();

        order.orderDetails = details.map((d) => ({
          _id: d._id,
          orderId: d.orderId.toString(),
          bookId: d.bookId._id.toString(),
          quantity: d.quantity,
          price: d.price,
          book: d.bookId,
        }));
      }

      res.status(200).json({
        success: true,
        count: orders.length,
        data: orders,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/orders/:id
 * @desc    Xem chi tiết đơn hàng
 * @access  Phụ thuộc permission "read" của resource "orders"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id)
        .populate("accountId", "username email firstName lastName")
        .lean();

      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      const details = await OrderDetail.find({ orderId: order._id })
        .populate("bookId", "title price")
        .lean();

      order.orderDetails = details.map((d) => ({
        _id: d._id,
        orderId: d.orderId.toString(),
        bookId: d.bookId._id.toString(),
        quantity: d.quantity,
        price: d.price,
        book: d.bookId,
      }));

      // USER chỉ xem đơn của họ
      if (
        req.user.role !== "ADMIN" &&
        order.accountId._id.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({
            success: false,
            message: "Không đủ quyền truy cập đơn hàng này",
          });
      }

      res.status(200).json({ success: true, data: order });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   POST /api/orders
 * @desc    Tạo đơn hàng
 * @access  Phụ thuộc permission "create" của resource "orders"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("orders", "create"),
  async (req, res) => {
    try {
      const {
        accountId,
        totalAmount,
        status,
        paymentMethod,
        shippingAddress,
        orderDetails,
      } = req.body;

      const userId = req.user.role === "ADMIN" ? accountId : req.user._id;

      const newOrder = await Order.create({
        accountId: userId,
        totalAmount,
        status: status || "PENDING",
        paymentMethod: paymentMethod || "CASH",
        shippingAddress,
      });

      if (orderDetails?.length > 0) {
        const detailsToInsert = orderDetails.map((item) => ({
          orderId: newOrder._id,
          bookId: item.bookId,
          quantity: item.quantity,
          price: item.price,
        }));
        await OrderDetail.insertMany(detailsToInsert);
      }

      res.status(201).json({
        success: true,
        message: "Tạo đơn hàng thành công",
        data: newOrder,
      });
    } catch (err) {
      res
        .status(400)
        .json({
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
 * @access  Phụ thuộc permission "update" của resource "orders"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "orders"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res
      .status(200)
      .json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedOrder,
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
 * @route   DELETE /api/orders/:id
 * @desc    Xóa đơn hàng
 * @access  Phụ thuộc permission "delete" của resource "orders"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });

    if (req.user.role !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "orders"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await Order.findByIdAndDelete(req.params.id);
    await OrderDetail.deleteMany({ orderId: req.params.id });

    res.status(200).json({ success: true, message: "Xóa đơn hàng thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
