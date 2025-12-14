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
router.get("/", async (req, res) => {
  try {
    const {
      search,
      title,
      imageUrl,
      linkUrl,
      position,
      isActive,
      minStartDate,
      maxStartDate,
      minEndDate,
      maxEndDate,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};
    matchStage.isDeleted = { $ne: true };

    // Search text fields
    if (search) {
      matchStage.$or = [{ title: { $regex: search, $options: "i" } }];
    }
    if (imageUrl) matchStage.imageUrl = { $regex: imageUrl, $options: "i" };
    if (linkUrl) matchStage.linkUrl = { $regex: linkUrl, $options: "i" };
    if (position) matchStage.position = position.toUpperCase();
    if (isActive !== undefined) matchStage.isActive = isActive === "true";

    // Range filters helper
    const addRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min) matchStage[field].$gte = new Date(min);
        if (max) matchStage[field].$lte = new Date(max);
      }
    };

    addRangeFilter("startDate", minStartDate, maxStartDate);
    addRangeFilter("endDate", minEndDate, maxEndDate);

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [{ title: { $regex: search, $options: "i" } }],
      });
    }

    // column filters
    if (title) {
      filters.push({
        title: { $regex: title, $options: "i" },
      });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Banner.aggregate([
      { $match: matchStage },
      { $sort: { orderDate: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total =
      result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi xem danh sách banner`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/banners/trash/deleted
 * @desc    Lấy danh sách banner trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("banners", "read"),
  async (req, res) => {
    try {
      const {
        search,
        title,
        imageUrl,
        linkUrl,
        position,
        isActive,
        minStartDate,
        maxStartDate,
        minEndDate,
        maxEndDate,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const filters = [];
      filters.push({ isDeleted: true });

      if (search) {
        filters.push({
          $or: [{ title: { $regex: search, $options: "i" } }],
        });
      }

      if (title) {
        filters.push({ title: { $regex: title, $options: "i" } });
      }

      if (imageUrl) {
        filters.push({ imageUrl: { $regex: imageUrl, $options: "i" } });
      }

      if (linkUrl) {
        filters.push({ linkUrl: { $regex: linkUrl, $options: "i" } });
      }

      if (position) {
        filters.push({ position: position.toUpperCase() });
      }

      if (isActive !== undefined) {
        filters.push({ isActive: isActive === "true" });
      }

      const addRange = (field, min, max) => {
        if (min || max) {
          const range = {};
          if (min) range.$gte = new Date(min);
          if (max) range.$lte = new Date(max);
          filters.push({ [field]: range });
        }
      };

      addRange("startDate", minStartDate, maxStartDate);
      addRange("endDate", minEndDate, maxEndDate);

      const matchStage = filters.length > 0 ? { $and: filters } : {};

      const result = await Banner.aggregate([
        { $match: matchStage },
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ]);

      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác banner`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/banners/:id
 * @desc    Lấy chi tiết 1 banner
 */
router.get("/:id", async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy banner" });
    res.status(200).json({ success: true, data: banner });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết banner ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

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
 * @route   PATCH /api/banners/restore/:id
 * @desc    Khôi phục banner
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("banners", "update"),
  async (req, res) => {
    try {
      const banner = await Banner.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!banner)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({ success: true, message: "Đã khôi phục banner", data: banner });
      await logService.info(
        `User ${req.user.username} khôi phục banner ${banner._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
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
      const deletedBanner = await Banner.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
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
