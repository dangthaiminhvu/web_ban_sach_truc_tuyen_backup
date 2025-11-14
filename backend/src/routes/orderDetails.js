import express from "express";
import OrderDetail from "../models/OrderDetail.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/order-details
 * @desc Lấy tất cả order details
 * @access Phụ thuộc permission "read" của resource "order-details"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("order-details", "read"),
  async (req, res) => {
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
  }
);

/**
 * @route GET /api/order-details/:id
 * @desc Lấy chi tiết 1 OrderDetail
 * @access Phụ thuộc permission "read"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("order-details", "read"),
  async (req, res) => {
    try {
      const detail = await OrderDetail.findById(req.params.id)
        .populate("orderId", "accountId orderDate totalAmount status")
        .populate("bookId", "title price");
      if (!detail)
        return res
          .status(404)
          .json({
            success: false,
            message: "Không tìm thấy chi tiết đơn hàng",
          });
      res.status(200).json({ success: true, data: detail });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route POST /api/order-details
 * @desc Tạo mới OrderDetail
 * @access Phụ thuộc permission "create"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("order-details", "create"),
  async (req, res) => {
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
  }
);

/**
 * @route PUT /api/order-details/:id
 * @desc Cập nhật OrderDetail
 * @access Phụ thuộc permission "update"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const detail = await OrderDetail.findById(req.params.id);
    if (!detail)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy chi tiết đơn hàng" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "order-details"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedDetail = await OrderDetail.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedDetail,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
  }
});

/**
 * @route DELETE /api/order-details/:id
 * @desc Xóa OrderDetail
 * @access Phụ thuộc permission "delete"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const detail = await OrderDetail.findById(req.params.id);
    if (!detail)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy chi tiết đơn hàng" });

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "order-details"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await OrderDetail.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
