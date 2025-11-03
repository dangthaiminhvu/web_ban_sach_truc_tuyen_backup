import express from "express";
import OrderDetail from "../models/OrderDetail.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route GET /api/order-details
 * @desc Lấy tất cả order details (ADMIN)
 * @access ADMIN
 */
router.get("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const details = await OrderDetail.find()
      .populate("orderId", "accountId orderDate totalAmount status")
      .populate("bookId", "title price");
    res
      .status(200)
      .json({ success: true, count: details.length, data: details });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/order-details/:id
 * @desc Lấy chi tiết 1 OrderDetail
 * @access ADMIN
 */
router.get("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const detail = await OrderDetail.findById(req.params.id)
      .populate("orderId", "accountId orderDate totalAmount status")
      .populate("bookId", "title price");
    if (!detail)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy chi tiết đơn hàng" });
    res.status(200).json({ success: true, data: detail });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route POST /api/order-details
 * @desc Tạo mới OrderDetail (ADMIN)
 * @access ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const { orderId, bookId, quantity, price } = req.body;
    if (!orderId || !bookId || !quantity || !price) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu dữ liệu bắt buộc" });
    }

    const newDetail = new OrderDetail({ orderId, bookId, quantity, price });
    await newDetail.save();

    res.status(201).json({
      success: true,
      message: "Tạo chi tiết đơn hàng thành công",
      data: newDetail,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route PUT /api/order-details/:id
 * @desc Cập nhật OrderDetail (ADMIN)
 * @access ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedDetail = await OrderDetail.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedDetail)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy chi tiết đơn hàng" });
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedDetail,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/order-details/:id
 * @desc Xóa OrderDetail (ADMIN)
 * @access ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedDetail = await OrderDetail.findByIdAndDelete(req.params.id);
    if (!deletedDetail)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy chi tiết đơn hàng" });
    res.status(200).json({ success: true, message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
