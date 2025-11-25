import express from "express";
import BookType from "../models/BookType.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/book-types
 * @desc    Lấy danh sách tất cả loại sách
 * @access  Phụ thuộc permission "read" của resource "book-types"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("book-types", "read"),
  async (req, res) => {
    try {
      const bookTypes = await BookType.find().populate("parent", "name").lean();
      res
        .status(200)
        .json({ success: true, count: bookTypes.length, data: bookTypes });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/book-types/parent
 * @desc    Lấy theo những thứ có cùng thể loại cha
 */
router.get(
  "/parents",
  verifyToken,
  checkPermission("book-types", "read"),
  async (req, res) => {
    try {
      const parents = await BookType.find({ parent: null })
        .populate("parent", "name")
        .limit(7)
        .lean();
      res.json({ success: true, data: parents });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/book-types/:id
 * @desc    Lấy chi tiết 1 loại sách
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("book-types", "read"),
  async (req, res) => {
    try {
      const bookType = await BookType.findById(req.params.id);
      if (!bookType)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy loại sách" });
      res.status(200).json({ success: true, data: bookType });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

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
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo loại sách",
        error: err.message,
      });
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
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
    }
  }
);

export default router;
