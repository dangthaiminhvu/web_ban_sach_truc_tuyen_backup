import express from "express";
import BookCover from "../models/BookCover.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/book-covers
 * @desc    Lấy danh sách loại bìa sách + tìm kiếm + phân trang
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const { search, name, description } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === Tất cả filter đều là field gốc → để TRƯỚC lookup (không cần lookup gì cả) ===
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // Global search
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Filter theo từng cột
    if (name) {
      filters.push({ name: { $regex: name, $options: "i" } });
    }
    if (description) {
      filters.push({ description: { $regex: description, $options: "i" } });
    }

    // Tạo matchStage đúng cách (xử lý cả trường hợp chỉ có 1 filter)
    const matchStage = filters.length > 0 ? { $and: filters } : {};

    // === Pipeline ===
    const result = await BookCover.aggregate([
      { $match: matchStage },

      // Không cần lookup → đơn giản nhất dự án
      { $sort: { createdAt: -1 } }, // Dùng createdAt, không có orderDate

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
    await logService.error(`Lỗi khi xem danh sách loại bìa sách`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/book-covers/trash/deleted
 * @desc    Lấy danh sách loại bìa trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("books", "read"),
  async (req, res) => {
    try {
      const covers = await BookCover.find({ isDeleted: true }).sort({
        deletedAt: -1,
      });
      res.json({ success: true, count: covers.length, data: covers });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/book-covers/:id
 * @desc    Lấy chi tiết 1 loại bìa
 */
router.get("/:id", async (req, res) => {
  try {
    const cover = await BookCover.findById(req.params.id);
    if (!cover)
      return res.status(404).json({ message: "Không tìm thấy loại bìa" });

    res.json({ success: true, data: cover });
  } catch (err) {
    res.status(500).json({ error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết loại bìa ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   POST /api/book-covers
 * @desc    Tạo mới loại bìa
 */
router.post(
  "/",
  verifyToken,
  checkPermission("books", "create"),
  async (req, res) => {
    try {
      const newCover = new BookCover(req.body);
      await newCover.save();

      res.status(201).json({
        success: true,
        message: "Tạo loại bìa thành công",
        data: newCover,
      });
      await logService.info(
        `User ${req.user.username} tạo loại bìa ${newCover._id}`,
        req.user._id,
        { title: newCover.title }
      );
    } catch (err) {
      res.status(400).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo loại bìa`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/book-covers/:id
 * @desc    Cập nhật loại bìa
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("books", "update"),
  async (req, res) => {
    try {
      const updatedCover = await BookCover.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );

      if (!updatedCover)
        return res.status(404).json({ message: "Không tìm thấy loại bìa" });

      res.json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedCover,
      });
      await logService.info(
        `User ${req.user.username} cập nhật loại bìa ${updatedCover._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật loại bìa ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/book-covers/restore/:id
 * @desc    Khôi phục loại bìa
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("books", "update"),
  async (req, res) => {
    try {
      const cover = await BookCover.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!cover)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({
        success: true,
        message: "Đã khôi phục loại bìa",
        data: cover,
      });
      await logService.info(
        `User ${req.user.username} khôi phục loại bìa ${cover._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/book-covers/:id
 * @desc    Xóa loại bìa
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("books", "delete"),
  async (req, res) => {
    try {
      const deleted = await BookCover.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );

      if (!deleted)
        return res.status(404).json({ message: "Không tìm thấy loại bìa" });

      res.json({ success: true, message: "Xóa loại bìa thành công" });
      await logService.info(
        `User ${req.user.username} xóa loại bìa ${deleted._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa loại bìa ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
