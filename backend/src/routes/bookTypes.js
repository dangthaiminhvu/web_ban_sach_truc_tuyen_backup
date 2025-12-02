import express from "express";
import BookType from "../models/BookType.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/book-types
 * @desc    Lấy danh sách tất cả loại sách
 * @access  Phụ thuộc permission "read" của resource "book-types"
 */
router.get("/", async (req, res) => {
  try {
    const { search, parentName } = req.query;
    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    if (search) {
      matchStage.name = { $regex: search, $options: "i" };
    }

    // Nếu muốn filter theo tên parent
    const filters = [];
    if (parentName) {
      filters.push({ "parent.name": { $regex: parentName, $options: "i" } });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    // Aggregation để vừa populate parent vừa phân trang + total
    const result = await BookType.aggregate([
      { $match: matchStage },
      {
        $lookup: {
          from: "booktypes",
          localField: "parent",
          foreignField: "_id",
          as: "parent",
        },
      },
      { $unwind: { path: "$parent", preserveNullAndEmptyArrays: true } },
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
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
      data: result[0].data,
    });

    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem danh sách loại sách`,
      req.user?._id ?? null,
      { page, pageSize, count: result[0].data.length }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem danh sách loại sách`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   GET /api/book-types/parent
 * @desc    Lấy theo những thứ có cùng thể loại cha
 */
router.get("/parents", async (req, res) => {
  try {
    const parents = await BookType.find({ parent: null })
      .populate("parent", "name")
      .limit(7)
      .lean();
    res.json({ success: true, data: parents });
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem danh sách loại sách cha`,
      req.user?._id ?? null,
      { count: parents.length }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${
        req.user?.username ?? "Guest"
      } xem danh sách loại sách cha`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   GET /api/book-types/:id
 * @desc    Lấy chi tiết 1 loại sách
 */
router.get("/:id", async (req, res) => {
  try {
    const bookType = await BookType.findById(req.params.id);
    if (!bookType)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy loại sách" });
    res.status(200).json({ success: true, data: bookType });
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem chi tiết loại sách ${
        req.params.id
      }`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết loại sách ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   POST /api/book-types
 * @desc    Tạo mới loại sách
 */
router.post(
  "/",
  verifyToken,
  checkPermission("book-types", "create"),
  async (req, res) => {
    try {
      const newBookType = new BookType(req.body);
      await newBookType.save();
      res.status(201).json({
        success: true,
        message: "Tạo loại sách thành công",
        data: newBookType,
      });
      await logService.info(
        `User ${req.user.username} tạo loại sách ${newBookType._id}`,
        req.user._id,
        { name: newBookType.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo loại sách",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo loại sách`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/book-types/:id
 * @desc    Cập nhật loại sách
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("book-types", "update"),
  async (req, res) => {
    try {
      const updatedBookType = await BookType.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );
      if (!updatedBookType)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy loại sách" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedBookType,
      });
      await logService.info(
        `User ${req.user.username} cập nhật loại sách ${updatedBookType._id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật loại sách ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/book-types/:id
 * @desc    Xóa loại sách
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("book-types", "delete"),
  async (req, res) => {
    try {
      const deletedBookType = await BookType.findByIdAndDelete(req.params.id);
      if (!deletedBookType)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy loại sách" });
      res
        .status(200)
        .json({ success: true, message: "Xóa loại sách thành công" });
      await logService.info(
        `User ${req.user.username} xóa loại sách ${deletedBookType._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa loại sách ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
