import express from "express";
import OrderDetail from "../models/OrderDetail.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/order-details
 * @desc Lấy tất cả order details
 * @access Phụ thuộc permission "read" của resource "orders"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const details = await OrderDetail.find()
        .populate("orderId", "accountId orderDate totalAmount status")
        .populate("bookId", "title price");
      res
        .status(200)
        .json({ success: true, count: details.length, data: details });
      await logService.info(
        `User ${req.user.username} xem danh sách chi tiết đơn hàng`,
        req.user._id,
        { count: details.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách chi tiết đơn hàng`,
        req.user?._id,
        { error: err.message }
      );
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
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const detail = await OrderDetail.findById(req.params.id)
        .populate("orderId", "accountId orderDate totalAmount status")
        .populate("bookId", "title price");
      if (!detail)
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy chi tiết đơn hàng",
        });
      res.status(200).json({ success: true, data: detail });
      await logService.info(
        `User ${req.user.username} xem chi tiết OrderDetail ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết OrderDetail ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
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
  checkPermission("orders", "create"),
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
      await logService.info(
        `User ${req.user.username} tạo OrderDetail ${newDetail._id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo OrderDetail`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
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
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "orders"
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
    await logService.info(
      `User ${req.user.username} cập nhật OrderDetail ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật OrderDetail ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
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
    if (req.user.role.name !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "orders"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await OrderDetail.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa thành công" });
    await logService.info(
      `User ${req.user.username} xóa OrderDetail ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa OrderDetail ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
