import express from "express";
import Order from "../models/Order.js";
import OrderDetail from "../models/OrderDetail.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách đơn hàng
 * @access  ADMIN xem tất cả, USER chỉ xem của họ
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const query = req.user.role === "ADMIN" ? {} : { accountId: req.user._id };

    const orders = await Order.find(query)
      .populate("accountId", "username email firstName lastName")
      .lean();

    for (const order of orders) {
      // Lấy chi tiết order
      const details = await OrderDetail.find({ orderId: order._id })
        .populate("bookId", "title price") // populate chỉ để lấy dữ liệu book
        .lean();

      // Chuyển bookId thành string, lưu object book riêng
      order.orderDetails = details.map((d) => ({
        _id: d._id,
        orderId: d.orderId.toString(),
        bookId: d.bookId._id.toString(), // luôn là string
        quantity: d.quantity,
        price: d.price,
        book: d.bookId, // giữ object book để frontend render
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
});

/**
 * @route   GET /api/orders/:id
 * @desc    Xem chi tiết đơn hàng
 * @access  ADMIN xem được tất cả, USER chỉ xem đơn của họ
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("accountId", "username email firstName lastName")
      .lean();

    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });

    // Lấy chi tiết order
    const details = await OrderDetail.find({ orderId: order._id })
      .populate("bookId", "title price")
      .lean();

    order.orderDetails = details.map((d) => ({
      _id: d._id,
      orderId: d.orderId.toString(),
      bookId: d.bookId._id.toString(), // luôn string
      quantity: d.quantity,
      price: d.price,
      book: d.bookId, // object book để frontend render
    }));

    // Kiểm tra quyền user
    if (
      req.user.role !== "ADMIN" &&
      order.accountId._id.toString() !== req.user._id.toString()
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
 * @desc    Người dùng hoặc admin tạo đơn hàng
 * @access  USER, ADMIN
 */
router.post("/", verifyToken, async (req, res) => {
  try {
    const {
      accountId, // nếu admin tạo giúp user
      totalAmount,
      status,
      paymentMethod,
      shippingAddress,
      orderDetails, // [{ bookId, quantity, price }]
    } = req.body;

    // ✅ Nếu user => luôn là chính họ
    const userId = req.user.role === "ADMIN" ? accountId : req.user._id;

    // Tạo đơn hàng
    const newOrder = await Order.create({
      accountId: userId,
      totalAmount,
      status: status || "PENDING",
      paymentMethod: paymentMethod || "CASH",
      shippingAddress,
    });

    // Tạo chi tiết đơn hàng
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
    console.error("❌ Lỗi khi tạo đơn hàng:", err);
    res.status(400).json({
      success: false,
      message: "Không thể tạo đơn hàng",
      error: err.message,
    });
  }
});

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
    // 1️⃣ Tìm và xóa Order
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đơn hàng" });

    // 2️⃣ Xóa tất cả OrderDetail liên quan
    await OrderDetail.deleteMany({ orderId: req.params.id });

    res.status(200).json({ success: true, message: "Xóa đơn hàng thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
