import express from "express";
import Bank from "../models/Bank.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/banks
 * @desc    Lấy danh sách tất cả ngân hàng
 * @access  Có thể kiểm soát bằng permission
 */
router.get(
  "/",
  verifyToken,
  checkPermission("banks", "read"),
  async (req, res) => {
    try {
      const banks = await Bank.find().populate("companyId", "name taxCode");
      res.status(200).json({ success: true, count: banks.length, data: banks });
      await logService.info(
        `User ${req.user.username} xem danh sách ngân hàng`,
        req.user._id,
        { count: banks.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách ngân hàng`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   GET /api/banks/:id
 * @desc    Lấy chi tiết 1 ngân hàng
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("banks", "read"),
  async (req, res) => {
    try {
      const bank = await Bank.findById(req.params.id).populate(
        "companyId",
        "name taxCode"
      );
      if (!bank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res.status(200).json({ success: true, data: bank });
      await logService.info(
        `User ${req.user.username} xem chi tiết ngân hàng ${bank._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/banks
 * @desc    Tạo mới ngân hàng
 */
router.post(
  "/",
  verifyToken,
  checkPermission("banks", "create"),
  async (req, res) => {
    try {
      const newBank = new Bank(req.body);
      await newBank.save();
      res.status(201).json({
        success: true,
        message: "Tạo ngân hàng thành công",
        data: newBank,
      });
      await logService.info(
        `User ${req.user.username} tạo ngân hàng ${newBank._id}`,
        req.user._id,
        { bankName: newBank.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo ngân hàng",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo ngân hàng`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/banks/:id
 * @desc    Cập nhật ngân hàng
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("banks", "update"),
  async (req, res) => {
    try {
      const updatedBank = await Bank.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );
      if (!updatedBank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedBank,
      });
      await logService.info(
        `User ${req.user.username} cập nhật ngân hàng ${updatedBank._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/banks/:id
 * @desc    Xóa ngân hàng
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("banks", "delete"),
  async (req, res) => {
    try {
      const deletedBank = await Bank.findByIdAndDelete(req.params.id);
      if (!deletedBank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res
        .status(200)
        .json({ success: true, message: "Xóa ngân hàng thành công" });
      await logService.info(
        `User ${req.user.username} xóa ngân hàng ${deletedBank._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
