import express from "express";
import Order from "../models/Order.js";
import OrderDetail from "../models/OrderDetail.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách đơn hàng
 * @access  Phụ thuộc permission "read" của resource "orders"
 *          Nếu có "admin_panel" read=true, lấy tất cả; ngược lại chỉ xem đơn của họ
 */
router.get(
  "/",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      // Kiểm tra nếu user có quyền truy cập admin_panel (read) để lấy tất cả orders
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      const query = hasAdminAccess ? {} : { accountId: req.user._id };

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
      await logService.info(
        `User ${req.user.username} xem danh sách đơn hàng`,
        req.user._id,
        { count: orders.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách đơn hàng`,
        req.user?._id,
        { error: err.message }
      );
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

      // Nếu không có quyền admin_panel read, chỉ xem đơn của họ
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId._id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền truy cập đơn hàng này",
        });
      }

      res.status(200).json({ success: true, data: order });
      await logService.info(
        `User ${req.user.username} xem chi tiết đơn hàng ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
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

      // Nếu có quyền admin_panel read, cho phép chỉ định accountId; ngược lại dùng _id của user
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      const userId = hasAdminAccess ? accountId : req.user._id;

      // Kiểm tra nếu userId được yêu cầu nhưng không có quyền admin
      if (
        !hasAdminAccess &&
        accountId &&
        accountId !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền tạo đơn hàng cho tài khoản khác",
        });
      }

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
      await logService.info(
        `User ${req.user.username} tạo đơn hàng ${newOrder._id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo đơn hàng",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo đơn hàng`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/orders/:id
 * @desc    Cập nhật đơn hàng
 * @access  Phụ thuộc permission "update" của resource "orders"
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("orders", "update"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      // Nếu không có quyền admin_panel read, chỉ cập nhật đơn của họ
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền cập nhật đơn hàng này",
        });
      }

      // Cập nhật các field cơ bản
      order.totalAmount = req.body.totalAmount ?? order.totalAmount;
      order.status = req.body.status ?? order.status;
      order.paymentMethod = req.body.paymentMethod ?? order.paymentMethod;
      order.shippingAddress = req.body.shippingAddress ?? order.shippingAddress;

      // ---- Xử lý orderDetails ----
      if (req.body.orderDetails && Array.isArray(req.body.orderDetails)) {
        for (const d of req.body.orderDetails) {
          if (!d._id) {
            // Item mới thì push vào
            order.orderDetails.push({
              orderId: order._id,
              bookId: d.bookId,
              quantity: d.quantity,
              price: d.price,
            });
          } else {
            // Item cũ thì update
            const existing = order.orderDetails.id(d._id);
            if (existing) {
              existing.bookId = d.bookId ?? existing.bookId;
              existing.quantity = d.quantity ?? existing.quantity;
              existing.price = d.price ?? existing.price;
            }
          }
        }
      }

      await order.save();

      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: order,
      });
      await logService.info(
        `User ${req.user.username} cập nhật đơn hàng ${req.params.id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/orders/:id
 * @desc    Xóa đơn hàng
 * @access  Phụ thuộc permission "delete" của resource "orders"
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("orders", "delete"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      // Nếu không có quyền admin_panel read, chỉ xóa đơn của họ
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền xóa đơn hàng này",
        });
      }

      await Order.findByIdAndDelete(req.params.id);
      await OrderDetail.deleteMany({ orderId: req.params.id });

      res
        .status(200)
        .json({ success: true, message: "Xóa đơn hàng thành công" });
      await logService.info(
        `User ${req.user.username} xóa đơn hàng ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
