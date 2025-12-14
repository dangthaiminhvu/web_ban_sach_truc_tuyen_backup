import express from "express";
import Branch from "../models/Branch.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/branches
 * @desc    Lấy danh sách chi nhánh + lọc động + phân trang
 * @access  Private (nên thêm verifyToken nếu cần)
 */
router.get("/", async (req, res) => {
  try {
    const { search, name, address, phone, email, status, companyName } =
      req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Filter TRƯỚC lookup (field gốc của Branch) ===
    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    // Global search
    if (search) {
      preLookupFilters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Filter từng cột
    if (name) preLookupFilters.push({ name: { $regex: name, $options: "i" } });
    if (address)
      preLookupFilters.push({ address: { $regex: address, $options: "i" } });
    if (phone)
      preLookupFilters.push({ phone: { $regex: phone, $options: "i" } });
    if (email)
      preLookupFilters.push({ email: { $regex: email, $options: "i" } });
    if (status) preLookupFilters.push({ status: status.toUpperCase() });

    // Tạo matchStage đúng cách (xử lý cả trường hợp chỉ có 1 filter)
    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Filter SAU lookup (company.name) ===
    const postLookupFilters = [];

    if (companyName) {
      postLookupFilters.push({
        "company.name": { $regex: companyName, $options: "i" },
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    // === 3. Pipeline ===
    const pipeline = [
      { $match: preMatch },

      // Join với Company
      {
        $lookup: {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },

      // Lọc theo tên công ty (nếu có)
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      // Sắp xếp theo createdAt (Branch không có orderDate)
      { $sort: { createdAt: -1 } },

      // Phân trang
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    const result = await Branch.aggregate(pipeline);
    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách chi nhánh`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/branches/trash/deleted
 * @desc    Lấy danh sách chi nhánh trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("branches", "read"),
  async (req, res) => {
    try {
      const { search, name, address, phone, email, status, companyName } =
        req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      if (search) {
        preLookupFilters.push({
          $or: [
            { name: { $regex: search, $options: "i" } },
            { address: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (name) {
        preLookupFilters.push({ name: { $regex: name, $options: "i" } });
      }

      if (address) {
        preLookupFilters.push({ address: { $regex: address, $options: "i" } });
      }

      if (phone) {
        preLookupFilters.push({ phone: { $regex: phone, $options: "i" } });
      }

      if (email) {
        preLookupFilters.push({ email: { $regex: email, $options: "i" } });
      }

      if (status) {
        preLookupFilters.push({ status: status.toUpperCase() });
      }

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (companyName) {
        postLookupFilters.push({
          "company.name": { $regex: companyName, $options: "i" },
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        { $match: preMatch },
        {
          $lookup: {
            from: "companies",
            localField: "companyId",
            foreignField: "_id",
            as: "company",
          },
        },
        { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Branch.aggregate(pipeline);
      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác chi nhánh`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/branches/:id
 * @desc    Lấy chi tiết 1 chi nhánh
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("branches", "read"),
  async (req, res) => {
    try {
      const branch = await Branch.findById(req.params.id).populate(
        "companyId",
        "name taxCode"
      );
      if (!branch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res.status(200).json({ success: true, data: branch });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết chi nhánh ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/branches
 * @desc    Tạo mới chi nhánh
 */
router.post(
  "/",
  verifyToken,
  checkPermission("branches", "create"),
  async (req, res) => {
    try {
      const newBranch = new Branch(req.body);
      await newBranch.save();
      res.status(201).json({
        success: true,
        message: "Tạo chi nhánh thành công",
        data: newBranch,
      });
      await logService.info(
        `User ${req.user.username} tạo chi nhánh ${newBranch._id}`,
        req.user._id,
        { name: newBranch.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo chi nhánh",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo chi nhánh`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/branches/:id
 * @desc    Cập nhật chi nhánh
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("branches", "update"),
  async (req, res) => {
    try {
      const updatedBranch = await Branch.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );
      if (!updatedBranch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res.status(200).json({
        success: true,
        message: "Cập nhật chi nhánh thành công",
        data: updatedBranch,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
    }
  }
);

/**
 * @route   PATCH /api/branches/restore/:id
 * @desc    Khôi phục chi nhánh
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("branches", "update"),
  async (req, res) => {
    try {
      const branch = await Branch.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!branch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({
        success: true,
        message: "Đã khôi phục chi nhánh",
        data: branch,
      });
      await logService.info(
        `User ${req.user.username} khôi phục chi nhánh ${branch._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/branches/:id
 * @desc    Xóa chi nhánh
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("branches", "delete"),
  async (req, res) => {
    try {
      const deletedBranch = await Branch.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
      if (!deletedBranch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res
        .status(200)
        .json({ success: true, message: "Xóa chi nhánh thành công" });
      await logService.info(
        `User ${req.user.username} xóa chi nhánh ${deletedBranch._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa chi nhánh ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
