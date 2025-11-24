import express from "express";
import BookCover from "../models/BookCover.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/book-covers
 * @desc    Lấy danh sách tất cả loại bìa sách
 * @access  Permission: read (resource: bookCovers)
 */
router.get(
  "/",
  verifyToken,
  checkPermission("books", "read"),
  async (req, res) => {
    try {
      const covers = await BookCover.find();

      res.status(200).json({
        success: true,
        count: covers.length,
        data: covers,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/book-covers/:id
 * @desc    Lấy chi tiết 1 loại bìa
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("books", "read"),
  async (req, res) => {
    try {
      const cover = await BookCover.findById(req.params.id);
      if (!cover)
        return res.status(404).json({ message: "Không tìm thấy loại bìa" });

      res.json({ success: true, data: cover });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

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
    } catch (err) {
      res.status(400).json({ error: err.message });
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
    } catch (err) {
      res.status(400).json({ error: err.message });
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
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

export default router;
