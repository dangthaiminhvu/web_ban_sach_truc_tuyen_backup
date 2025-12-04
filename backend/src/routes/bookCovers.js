import express from "express";
import BookCover from "../models/BookCover.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/book-covers
 * @desc    Lấy danh sách tất cả loại bìa sách
 * @access  Tất cả mọi người đều có quyền xem
 */
router.get("/", async (req, res) => {
  try {
    const { search, name, description } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (description)
      matchStage.description = { $regex: description, $options: "i" };

    // No range filters

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    if (name) {
      filters.push({
        name: { $regex: name, $options: "i" },
      });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await BookCover.aggregate([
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
    await logService.error(`Lỗi khi xem danh sách loại bìa`, null, {
      error: err.message,
    });
  }
});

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
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem chi tiết loại bìa ${
        cover._id
      }`,
      req.user?._id ?? null
    );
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
 * @route   DELETE /api/book-covers/:id
 * @desc    Xóa loại bìa
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("books", "delete"),
  async (req, res) => {
    try {
      const deleted = await BookCover.findByIdAndDelete(req.params.id);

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
