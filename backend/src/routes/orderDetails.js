import express from "express";
import OrderDetail from "../models/OrderDetail.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/order-details
 * @desc    Lấy tất cả order details (Chỉ dùng để debug/report)
 */
router.get(
  "/",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      // Chỉ cho phép ADMIN xem full list này
      if (req.user.role.name !== "ADMIN") {
        return res.status(403).json({
          success: false,
          message: "Chỉ Admin mới được xem toàn bộ chi tiết",
        });
      }

      const details = await OrderDetail.find()
        .populate("orderId", "orderDate totalAmount status")
        .populate("bookId", "title price")
        .limit(100); // Giới hạn để tránh treo server

      res
        .status(200)
        .json({ success: true, count: details.length, data: details });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// CÁC ROUTE POST, PUT, DELETE ĐÃ BỊ XÓA VÌ KHÔNG AN TOÀN VỀ LOGIC KHO/TIỀN

export default router;
