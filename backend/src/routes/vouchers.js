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
 * @route   GET /api/vouchers/trash/deleted
 * @desc    Lấy danh sách voucher trong thùng rác (Filter + Pagination)
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("vouchers", "read"),
  async (req, res) => {
    try {
      const {
        search,
        code,
        description,
        discountType,
        status,
        isActive,
        // Numeric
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
        // Date
        minStartDate,
        maxStartDate,
        minEndDate,
        maxEndDate,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // 1. Match Stage
      const matchStage = {};

      // QUAN TRỌNG: Chỉ lấy item đã xóa mềm
      matchStage.isDeleted = true;

      // Global search
      if (search) {
        matchStage.$or = [
          { code: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ];
      }

      // Filter text & select
      if (code) matchStage.code = { $regex: code, $options: "i" };
      if (description)
        matchStage.description = { $regex: description, $options: "i" };
      if (discountType) matchStage.discountType = discountType; // Exact match
      if (status) matchStage.status = status; // Exact match
      if (isActive !== undefined) matchStage.isActive = isActive === "true";

      // Helper function cho Numeric Range
      const addNumberRange = (field, min, max) => {
        if (min !== undefined || max !== undefined) {
          matchStage[field] = {};
          if (min !== undefined) matchStage[field].$gte = Number(min);
          if (max !== undefined) matchStage[field].$lte = Number(max);
        }
      };

      addNumberRange("discountValue", minDiscountValue, maxDiscountValue);
      addNumberRange("minOrderAmount", minMinOrderAmount, maxMinOrderAmount);
      addNumberRange("maxDiscount", minMaxDiscount, maxMaxDiscount);
      addNumberRange("quantity", minQuantity, maxQuantity);
      addNumberRange("usageLimit", minUsageLimit, maxUsageLimit);
      addNumberRange("usedCount", minUsedCount, maxUsedCount);

      // Helper function cho Date Range
      const addDateRange = (field, min, max) => {
        if (min || max) {
          matchStage[field] = {};
          if (min) matchStage[field].$gte = new Date(min);
          if (max) matchStage[field].$lte = new Date(max);
        }
      };

      addDateRange("startDate", minStartDate, maxStartDate);
      addDateRange("endDate", minEndDate, maxEndDate);

      // 2. Pipeline
      const pipeline = [
        { $match: matchStage },
        { $sort: { deletedAt: -1 } }, // Sắp xếp theo ngày xóa
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Voucher.aggregate(pipeline);
      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data || [],
      });
    } catch (err) {
      console.error(err);
      await logService.error(`Lỗi khi xem thùng rác voucher`, req.user?._id, {
        error: err.message,
      });
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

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
 * @route   PATCH /api/reviews/restore/:id
 * @desc    Khôi phục đánh giá từ thùng rác
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Tìm trong thùng rác
    const review = await Review.findOne({
      _id: req.params.id,
      isDeleted: true,
    });

    if (!review)
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đánh giá trong thùng rác",
      });

    // === CHECK QUYỀN ===
    // Admin hoặc Chủ sở hữu hoặc Người có quyền Update được phép khôi phục
    const isOwner = review.accountId.toString() === req.user._id.toString();
    const isAdmin = req.user.role.name === "ADMIN";
    const canUpdate = req.user.role.permissions.find(
      (p) => p.resource === "reviews"
    )?.update;

    if (!isOwner && !isAdmin && !canUpdate) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    // Thực hiện khôi phục
    review.isDeleted = false;
    review.deletedAt = null;
    await review.save();

    res.json({ success: true, message: "Đã khôi phục đánh giá", data: review });
    await logService.info(
      `User ${req.user.username} khôi phục đánh giá ${review._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   DELETE /api/reviews/:id
 * @desc    Xóa đánh giá (Nấc 1: Vào thùng rác, Nấc 2: Xóa vĩnh viễn)
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đánh giá" });

    // === CHECK QUYỀN ===
    // Admin hoặc Chủ sở hữu hoặc Người có quyền Delete được phép xóa
    const isOwner = review.accountId.toString() === req.user._id.toString();
    const isAdmin = req.user.role.name === "ADMIN";
    const canDelete = req.user.role.permissions.find(
      (p) => p.resource === "reviews"
    )?.delete;

    if (!isOwner && !isAdmin && !canDelete) {
      return res
        .status(403)
        .json({ success: false, message: "Không có quyền xóa đánh giá này" });
    }

    // === LOGIC XÓA 2 NẤC ===
    if (!review.isDeleted) {
      // 1. Nếu chưa xóa -> Chuyển vào thùng rác (Soft Delete)
      review.isDeleted = true;
      review.deletedAt = new Date();
      await review.save();

      await logService.info(
        `User ${req.user.username} chuyển đánh giá ${req.params.id} vào thùng rác`,
        req.user._id
      );

      return res.status(200).json({
        success: true,
        message: "Đã chuyển đánh giá vào thùng rác",
      });
    } else {
      // 2. Nếu đã ở trong thùng rác -> Xóa vĩnh viễn (Hard Delete)
      await Review.findByIdAndDelete(req.params.id);

      await logService.warn(
        `User ${req.user.username} xóa vĩnh viễn đánh giá ${req.params.id}`,
        req.user._id
      );

      return res.status(200).json({
        success: true,
        message: "Đã xóa vĩnh viễn đánh giá",
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa đánh giá ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});
export default router;
