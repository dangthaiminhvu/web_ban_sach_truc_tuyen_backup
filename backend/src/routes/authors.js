import express from "express";
import Author from "../models/Author.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/authors
 * @desc    Lấy danh sách tất cả tác giả
 * @access  Public / hoặc kiểm soát bằng permission nếu muốn
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      firstName,
      lastName,
      email,
      address,
      gender,
      minDateOfBirth,
      maxDateOfBirth,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
      ];
    }
    if (email) matchStage.email = { $regex: email, $options: "i" };
    if (address) matchStage.address = { $regex: address, $options: "i" };
    if (gender) matchStage.gender = gender.toUpperCase();

    // Range filters helper
    const addRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min) matchStage[field].$gte = new Date(min);
        if (max) matchStage[field].$lte = new Date(max);
      }
    };

    addRangeFilter("dateOfBirth", minDateOfBirth, maxDateOfBirth);

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    if (firstName) {
      filters.push({
        firstName: { $regex: firstName, $options: "i" },
      });
    }
    if (lastName) {
      filters.push({
        lastName: { $regex: lastName, $options: "i" },
      });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Author.aggregate([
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
    await logService.error(`Lỗi khi xem danh sách tác giả`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/authors/:id
 * @desc    Lấy chi tiết 1 tác giả
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("authors", "read"),
  async (req, res) => {
    try {
      const author = await Author.findById(req.params.id);
      if (!author)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res.status(200).json({ success: true, data: author });
      await logService.info(
        `User ${req.user.username ?? "Guest"} xem chi tiết tác giả ${
          author._id
        }`,
        req.user?._id ?? null
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết tác giả ${
          req.params.id
        }`,
        req.user?._id ?? null,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/authors
 * @desc    Tạo mới tác giả
 */
router.post(
  "/",
  verifyToken,
  checkPermission("authors", "create"),
  async (req, res) => {
    try {
      const newAuthor = new Author(req.body);
      await newAuthor.save();
      res.status(201).json({
        success: true,
        message: "Tạo tác giả thành công",
        data: newAuthor,
      });
      await logService.info(
        `User ${req.user.username} tạo tác giả ${newAuthor._id}`,
        req.user._id,
        { authorName: newAuthor.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo tác giả",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo tác giả`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/authors/:id
 * @desc    Cập nhật thông tin tác giả
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("authors", "update"),
  async (req, res) => {
    try {
      const updatedAuthor = await Author.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!updatedAuthor)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedAuthor,
      });
      await logService.info(
        `User ${req.user.username} cập nhật tác giả ${updatedAuthor._id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật tác giả ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/authors/:id
 * @desc    Xóa tác giả
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("authors", "delete"),
  async (req, res) => {
    try {
      const deletedAuthor = await Author.findByIdAndDelete(req.params.id);
      if (!deletedAuthor)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tác giả" });
      res
        .status(200)
        .json({ success: true, message: "Xóa tác giả thành công" });
      await logService.info(
        `User ${req.user.username} xóa tác giả ${deletedAuthor._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa tác giả ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
