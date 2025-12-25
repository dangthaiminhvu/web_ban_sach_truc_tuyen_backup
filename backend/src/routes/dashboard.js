import express from "express";
import Order from "../models/Order.js";
import Book from "../models/Book.js";
import Account from "../models/Account.js";
import Role from "../models/Role.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import logService from "../services/logService.js";

const router = express.Router();

/**
 * @route   GET /api/dashboard/stats
 * @desc    Lấy số liệu thống kê tổng quan (KPI Cards)
 * @access  Private
 */
router.get(
  "/stats",
  verifyToken,
  checkPermission("admin_panel", "read"),
  async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const firstDayOfMonth = new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      );

      // --- 1. Lấy ID của Role 'USER' để đếm khách hàng ---
      // Vì bảng Account lưu role là ObjectId, ta phải tìm ObjectId của role USER trước
      const userRole = await Role.findOne({ name: "USER" });
      const userRoleId = userRole ? userRole._id : null;

      // --- 2. Chuẩn bị các Promise (Chạy song song) ---

      // A. Doanh thu hôm nay (Chỉ tính đơn đã thanh toán/hoàn thành/đã giao)
      // Loại bỏ PENDING (chưa chắc mua) và CANCELED
      const revenuePromise = Order.aggregate([
        {
          $match: {
            createdAt: { $gte: today },
            status: { $in: ["PAID", "SHIPPED", "COMPLETED"] },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]);

      // B. Đơn hàng mới cần xử lý (Pending)
      const pendingOrdersPromise = Order.countDocuments({
        status: "PENDING",
      });

      // C. Khách hàng mới trong tháng
      // Nếu không tìm thấy role USER thì trả về 0
      const newCustomersPromise = userRoleId
        ? Account.countDocuments({
            role: userRoleId,
            createdAt: { $gte: firstDayOfMonth },
          })
        : Promise.resolve(0);

      // D. Sách sắp hết hàng (Low Stock)
      // Giả sử < 10 là sắp hết
      const lowStockBooksPromise = Book.countDocuments({
        quantity: { $lt: 10 },
      });

      // --- 3. Thực thi song song ---
      const [revenueResult, pendingOrders, newUsers, lowStockBooks] =
        await Promise.all([
          revenuePromise,
          pendingOrdersPromise,
          newCustomersPromise,
          lowStockBooksPromise,
        ]);

      // --- 4. Trả về kết quả ---
      res.json({
        success: true,
        data: {
          revenueToday: revenueResult.length > 0 ? revenueResult[0].total : 0,
          pendingOrders, // Số đơn cần admin vào duyệt ngay
          newUsers, // KPI tăng trưởng khách hàng
          lowStockBooks, // Cảnh báo nhập hàng
        },
      });
    } catch (err) {
      console.error(err);
      await logService.error(`Lỗi Dashboard Stats`, req.user?._id, {
        error: err.stack,
      });
      res
        .status(500)
        .json({ success: false, message: "Lỗi server khi lấy thống kê" });
    }
  }
);

/**
 * @route   GET /api/dashboard/revenue-chart
 * @desc    Biểu đồ doanh thu
 */
router.get(
  "/revenue-chart",
  verifyToken,
  checkPermission("admin_panel", "read"),
  async (req, res) => {
    try {
      // 1. Lấy tham số từ Query String
      const { type = "day", from, to } = req.query;

      // type: "day" | "month" | "year"
      // from, to: string (YYYY-MM-DD)

      // 2. Xác định định dạng nhóm ngày (MongoDB format)
      let format = "%Y-%m-%d"; // Mặc định theo ngày
      if (type === "month") format = "%Y-%m";
      if (type === "year") format = "%Y";

      // 3. Xây dựng bộ lọc thời gian ($match)
      const matchStage = {
        status: { $in: ["PAID", "SHIPPED", "COMPLETED"] }, // Chỉ lấy đơn thành công
      };

      if (from || to) {
        matchStage.createdAt = {};
        if (from) matchStage.createdAt.$gte = new Date(from); // Từ ngày
        if (to) {
          // Đến cuối ngày đó (23:59:59)
          const toDate = new Date(to);
          toDate.setHours(23, 59, 59, 999);
          matchStage.createdAt.$lte = toDate;
        }
      } else {
        // Nếu không chọn ngày, mặc định lấy 30 ngày gần nhất (để tránh load quá nặng)
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() - 30);
        matchStage.createdAt = { $gte: defaultDate };
      }

      // 4. Query Aggregate
      const chartData = await Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: { $dateToString: { format: format, date: "$createdAt" } },
            totalRevenue: { $sum: "$totalAmount" },
            orderCount: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } }, // Sắp xếp tăng dần theo thời gian
      ]);

      res.json({ success: true, data: chartData });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/dashboard/order-status-distribution
 * @desc    Lấy phân bổ trạng thái đơn hàng cho biểu đồ tròn (Pie Chart)
 * @access  Private
 */
router.get(
  "/order-status-distribution",
  verifyToken,
  checkPermission("admin_panel", "read"),
  async (req, res) => {
    try {
      const { from, to } = req.query;

      // Xây dựng bộ lọc thời gian
      const matchStage = { isDeleted: { $ne: true } };

      if (from || to) {
        matchStage.createdAt = {};
        if (from) matchStage.createdAt.$gte = new Date(from);
        if (to) {
          const toDate = new Date(to);
          toDate.setHours(23, 59, 59, 999);
          matchStage.createdAt.$lte = toDate;
        }
      }

      const distribution = await Order.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      const formattedData = distribution.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      }, {});

      res.json({
        success: true,
        data: {
          PENDING: formattedData.PENDING || 0,
          PAID: formattedData.PAID || 0,
          SHIPPED: formattedData.SHIPPED || 0,
          COMPLETED: formattedData.COMPLETED || 0,
          CANCELED: formattedData.CANCELED || 0,
        },
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
