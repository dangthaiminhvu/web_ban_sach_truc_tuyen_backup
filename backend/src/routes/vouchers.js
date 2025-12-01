import express from "express";
import Voucher from "../models/Voucher.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/vouchers
 * @desc Lấy danh sách voucher
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      code,
      description,
      discountType,
      status,
      isActive,
      minDiscountValue,
      maxDiscountValue,
      minMinOrderAmount,
      maxMinOrderAmount,
      minMaxDiscount,
      maxMaxDiscount,
      minQuantity,
      maxQuantity,
      minUsageLimit,
      maxUsageLimit,
      minUsedCount,
      maxUsedCount,
      minStartDate,
      maxStartDate,
      minEndDate,
      maxEndDate,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { code: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (code) matchStage.code = { $regex: code, $options: "i" };
    if (description)
      matchStage.description = { $regex: description, $options: "i" };
    if (discountType) matchStage.discountType = discountType.toUpperCase();
    if (status) matchStage.status = status.toUpperCase();
    if (isActive !== undefined) matchStage.isActive = isActive === "true";

    // Range numeric filters helper
    const addRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min) matchStage[field].$gte = parseFloat(min);
        if (max) matchStage[field].$lte = parseFloat(max);
      }
    };

    addRangeFilter("discountValue", minDiscountValue, maxDiscountValue);
    addRangeFilter("minOrderAmount", minMinOrderAmount, maxMinOrderAmount);
    addRangeFilter("maxDiscount", minMaxDiscount, maxMaxDiscount);
    addRangeFilter("quantity", minQuantity, maxQuantity);
    addRangeFilter("usageLimit", minUsageLimit, maxUsageLimit);
    addRangeFilter("usedCount", minUsedCount, maxUsedCount);

    // Date range filters
    const addDateRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min) matchStage[field].$gte = new Date(min);
        if (max) matchStage[field].$lte = new Date(max);
      }
    };

    addDateRangeFilter("startDate", minStartDate, maxStartDate);
    addDateRangeFilter("endDate", minEndDate, maxEndDate);

    // No lookups needed for Voucher

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [
          { code: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    // No additional column filters needed beyond what's in matchStage

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Voucher.aggregate([
      { $match: matchStage },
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
    await logService.error(`Lỗi khi xem danh sách vouchers`, null, {
      error: err.message,
    });
  }
});

/**
 * @route GET /api/vouchers/:id
 * @desc Lấy chi tiết 1 voucher
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const voucher = await Voucher.findById(req.params.id);
    if (!voucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });
    res.status(200).json({ success: true, data: voucher });
    await logService.info(
      `User ${req.user?.username || "Guest"} xem chi tiết voucher ${
        req.params.id
      }`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username || "Guest"} xem chi tiết voucher ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route POST /api/vouchers
 * @desc Tạo voucher mới
 * @access Phụ thuộc permission "create" của resource "vouchers"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("vouchers", "create"),
  async (req, res) => {
    try {
      const newVoucher = new Voucher(req.body);
      await newVoucher.save();
      res.status(201).json({
        success: true,
        message: "Tạo voucher thành công",
        data: newVoucher,
      });
      await logService.info(
        `User ${req.user.username} tạo voucher ${newVoucher._id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user.username} tạo voucher`,
        req.user._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route PUT /api/vouchers/:id
 * @desc Cập nhật voucher
 * @access Owner hoặc dựa trên permission "update"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const voucher = await Voucher.findById(req.params.id);
    if (!voucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "vouchers"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật voucher" });
    }

    const updatedVoucher = await Voucher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật voucher thành công",
      data: updatedVoucher,
    });
    await logService.info(
      `User ${req.user.username} cập nhật voucher ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} cập nhật voucher ${req.params.id}`,
      req.user._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route DELETE /api/vouchers/:id
 * @desc Xóa voucher
 * @access Owner hoặc dựa trên permission "delete"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const voucher = await Voucher.findById(req.params.id);
    if (!voucher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy voucher" });

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "vouchers"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa voucher" });
    }

    await Voucher.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa voucher thành công" });
    await logService.info(
      `User ${req.user.username} xóa voucher ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} xóa voucher ${req.params.id}`,
      req.user._id,
      { error: err.message }
    );
  }
});

export default router;
