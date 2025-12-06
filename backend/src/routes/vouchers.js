import express from "express";
import Voucher from "../models/Voucher.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/vouchers
 * @desc    Lấy danh sách voucher + filter cực mạnh + phân trang
 * @access  Private (tùy bạn thêm verifyToken + permission)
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

      // Numeric ranges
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

      // Date ranges
      minStartDate,
      maxStartDate,
      minEndDate,
      maxEndDate,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === Tất cả filter đều là field gốc → để trước (không cần lookup) ===
    const filters = [];

    // 1. Global search
    if (search) {
      filters.push({
        $or: [
          { code: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }

    // 2. Filter từng cột
    if (code) filters.push({ code: { $regex: code, $options: "i" } });
    if (description)
      filters.push({ description: { $regex: description, $options: "i" } });
    if (discountType)
      filters.push({ discountType: discountType.toUpperCase() });
    if (status) filters.push({ status: status.toUpperCase() });
    if (isActive !== undefined) filters.push({ isActive: isActive === "true" });

    // 3. Helper range numeric
    const addRange = (field, min, max, isFloat = true) => {
      if (min !== undefined || max !== undefined) {
        const range = {};
        if (min !== undefined)
          range.$gte = isFloat ? parseFloat(min) : parseInt(min);
        if (max !== undefined)
          range.$lte = isFloat ? parseFloat(max) : parseInt(max);
        filters.push({ [field]: range });
      }
    };

    addRange("discountValue", minDiscountValue, maxDiscountValue);
    addRange("minOrderAmount", minMinOrderAmount, maxMinOrderAmount);
    addRange("maxDiscount", minMaxDiscount, maxMaxDiscount);
    addRange("quantity", minQuantity, maxQuantity, false);
    addRange("usageLimit", minUsageLimit, maxUsageLimit, false);
    addRange("usedCount", minUsedCount, maxUsedCount, false);

    // 4. Helper range date
    const addDateRange = (field, min, max) => {
      if (min || max) {
        const range = {};
        if (min) range.$gte = new Date(min);
        if (max) range.$lte = new Date(max);
        filters.push({ [field]: range });
      }
    };

    addDateRange("startDate", minStartDate, maxStartDate);
    addDateRange("endDate", minEndDate, maxEndDate);

    // 5. Match stage
    const matchStage = filters.length > 0 ? { $and: filters } : {};

    // 6. Pipeline
    const result = await Voucher.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } }, // chuẩn nhất cho Voucher

      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách vouchers`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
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
    if (req.user.role.name !== "ADMIN") {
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
    if (req.user.role.name !== "ADMIN") {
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
