import express from "express";
import ShippingMethod from "../models/ShippingMethod.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

const buildFilterStage = (query, baseMatch = {}) => {
  const { search, name, description, minPrice, maxPrice, isActive } = query;

  const matchStage = { ...baseMatch };
  const filters = [];

  // 1. Search chung
  if (search) {
    matchStage.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  // 2. Filter từng trường
  if (name) filters.push({ name: { $regex: name, $options: "i" } });
  if (description)
    filters.push({ description: { $regex: description, $options: "i" } });

  // 3. Filter Giá (Range)
  if (minPrice || maxPrice) {
    const priceFilter = {};
    if (minPrice) priceFilter.$gte = Number(minPrice);
    if (maxPrice) priceFilter.$lte = Number(maxPrice);
    filters.push({ price: priceFilter });
  }

  // 4. Filter Active
  if (isActive !== undefined) {
    filters.push({ isActive: isActive === "true" });
  }

  // Merge filters vào matchStage
  if (filters.length > 0) {
    if (matchStage.$or) {
      matchStage.$and = [{ $or: matchStage.$or }, ...filters];
      delete matchStage.$or;
    } else {
      matchStage.$and = filters;
    }
  }

  return matchStage;
};

/**
 * @route   GET /api/shipping-methods
 * @desc    Lấy danh sách (Phân trang + Full Filter)
 */
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Filter cơ bản: chưa xóa
    const matchStage = buildFilterStage(req.query, { isDeleted: false });

    const result = await ShippingMethod.aggregate([
      { $match: matchStage },
      { $sort: { price: 1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total = result[0].metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      page,
      pageSize,
      total,
      data: result[0].data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/shipping-methods/list-filter
 * @desc    Lấy danh sách rút gọn cho Dropdown
 */
router.get("/list-filter", async (req, res) => {
  try {
    const methods = await ShippingMethod.find({
      isDeleted: false,
      isActive: true,
    })
      .select("_id name price estimatedDeliveryTime")
      .sort({ price: 1 })
      .lean();
    res.json({ success: true, data: methods });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/shipping-methods/trash/deleted
 * @desc    Lấy thùng rác (Phân trang + Full Filter)
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("shipping-methods", "read"),
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // Filter cơ bản: đã xóa
      const matchStage = buildFilterStage(req.query, { isDeleted: true });

      const result = await ShippingMethod.aggregate([
        { $match: matchStage },
        { $sort: { updatedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ]);

      const total = result[0].metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/shipping-methods/:id
 * @desc    Lấy chi tiết 1 phương thức
 */
router.get("/:id", async (req, res) => {
  try {
    const method = await ShippingMethod.findById(req.params.id);
    if (!method) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy phương thức vận chuyển",
      });
    }
    res.status(200).json({ success: true, data: method });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/shipping-methods
 * @desc    Tạo phương thức vận chuyển mới
 * @access  Admin only
 */
router.post(
  "/",
  verifyToken,
  checkPermission("shipping-methods", "create"),
  async (req, res) => {
    try {
      const { name, price } = req.body;
      if (!name || price === undefined) {
        return res
          .status(400)
          .json({ success: false, message: "Thiếu tên hoặc giá cước" });
      }

      const newMethod = new ShippingMethod(req.body);
      await newMethod.save();

      res.status(201).json({
        success: true,
        message: "Tạo phương thức vận chuyển thành công",
        data: newMethod,
      });

      await logService.info(
        `User ${req.user.username} tạo shipping method ${newMethod.name}`,
        req.user._id,
        { methodId: newMethod._id }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo phương thức vận chuyển",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user.username} tạo shipping method`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

/**
 * @route   PUT /api/shipping-methods/:id
 * @desc    Cập nhật phương thức vận chuyển
 * @access  Admin only
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("shipping-methods", "update"),
  async (req, res) => {
    try {
      const method = await ShippingMethod.findById(req.params.id);
      if (!method) {
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy phương thức" });
      }

      const updatedMethod = await ShippingMethod.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      await logService.info(
        `User ${req.user.username} cập nhật shipping method ${updatedMethod.name}`,
        req.user._id,
        { methodId: updatedMethod._id, changes: req.body }
      );

      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedMethod,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật shipping method ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

/**
 * @route   PATCH /api/shipping-methods/restore/:id
 * @desc    Khôi phục phương thức (isDeleted -> false)
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("shipping-methods", "update"),
  async (req, res) => {
    try {
      const method = await ShippingMethod.findOne({
        _id: req.params.id,
        isDeleted: true,
      });

      if (!method) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy phương thức trong thùng rác",
        });
      }

      method.isDeleted = false;
      await method.save();

      res.json({
        success: true,
        message: "Khôi phục thành công",
        data: method,
      });

      await logService.info(
        `User ${req.user.username} khôi phục shipping method ${method.name}`,
        req.user._id,
        { restoredId: method._id }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/shipping-methods/:id
 * @desc    Xóa mềm (isDeleted = true)
 * @access  Admin only
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("shipping-methods", "delete"),
  async (req, res) => {
    try {
      const method = await ShippingMethod.findById(req.params.id);
      if (!method) {
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy phương thức" });
      }

      const updatedMethod = await ShippingMethod.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Đã xóa thành công (Soft Delete)",
        data: { _id: updatedMethod._id, isDeleted: updatedMethod.isDeleted },
      });

      await logService.info(
        `User ${req.user.username} xóa mềm shipping method ${method.name}`,
        req.user._id,
        { deletedId: method._id }
      );
    } catch (err) {
      res.status(500).json({
        success: false,
        message: "Lỗi server",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa shipping method ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

export default router;
