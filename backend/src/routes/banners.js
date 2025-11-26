import express from "express";
import Banner from "../models/Banner.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/banners
 * @desc    Lấy danh sách tất cả banner
 * @access  Có thể kiểm soát bằng permission
 */
router.get(
  "/",
  verifyToken,
  checkPermission("banners", "read"),
  async (req, res) => {
    try {
      const banners = await Banner.find();
      res
        .status(200)
        .json({ success: true, count: banners.length, data: banners });
      await logService.info(
        `User ${req.user.username} xem danh sách banner`,
        req.user._id,
        { count: banners.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách banner`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   GET /api/banners/:id
 * @desc    Lấy chi tiết 1 banner
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("banners", "read"),
  async (req, res) => {
    try {
      const banner = await Banner.findById(req.params.id);
      if (!banner)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy banner" });
      res.status(200).json({ success: true, data: banner });
      await logService.info(
        `User ${req.user.username} xem chi tiết banner ${banner._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết banner ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/banners
 * @desc    Tạo mới banner
 */
router.post(
  "/",
  verifyToken,
  checkPermission("banners", "create"),
  async (req, res) => {
    try {
      const newBanner = new Banner(req.body);
      await newBanner.save();
      res.status(201).json({
        success: true,
        message: "Tạo banner thành công",
        data: newBanner,
      });
      await logService.info(
        `User ${req.user.username} tạo banner ${newBanner._id}`,
        req.user._id,
        { bannerTitle: newBanner.title }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo banner",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo banner`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/banners/:id
 * @desc    Cập nhật banner
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("banners", "update"),
  async (req, res) => {
    try {
      const updatedBanner = await Banner.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!updatedBanner)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy banner" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedBanner,
      });
      await logService.info(
        `User ${req.user.username} cập nhật banner ${updatedBanner._id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật banner ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/banners/:id
 * @desc    Xóa banner
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("banners", "delete"),
  async (req, res) => {
    try {
      const deletedBanner = await Banner.findByIdAndDelete(req.params.id);
      if (!deletedBanner)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy banner" });
      res.status(200).json({ success: true, message: "Xóa banner thành công" });
      await logService.info(
        `User ${req.user.username} xóa banner ${deletedBanner._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa banner ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
