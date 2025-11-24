import express from "express";
import Book from "../models/Book.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

// ⭐ Thêm middleware discount
import applyBookDiscount from "../middlewares/applyBookDiscount.js";

const router = express.Router();

/**
 * @route   GET /api/books
 * @desc    Lấy danh sách tất cả sách
 * @access  Phụ thuộc permission "read" của resource "books"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("books", "read"),
  async (req, res) => {
    try {
      const books = await Book.find()
        .populate("authorId", "firstName lastName")
        .populate("publisherId", "name")
        .populate("bookTypeId", "name");

      res.status(200).json({
        success: true,
        count: books.length,
        data: books,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/books/:id
 * @desc    Lấy chi tiết 1 sách
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("books", "read"),
  async (req, res) => {
    try {
      const book = await Book.findById(req.params.id)
        .populate("authorId", "firstName lastName")
        .populate("publisherId", "name")
        .populate("bookTypeId", "name");

      if (!book)
        return res.status(404).json({ message: "Không tìm thấy sách" });
      res.json(book);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

/**
 * @route   POST /api/books
 * @desc    Tạo mới sách
 */
router.post(
  "/",
  verifyToken,
  checkPermission("books", "create"),
  applyBookDiscount,
  async (req, res) => {
    try {
      const newBook = new Book(req.body);
      await newBook.save();
      res.status(201).json({ message: "Tạo sách thành công", data: newBook });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

/**
 * @route   PUT /api/books/:id
 * @desc    Cập nhật sách
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("books", "update"),
  applyBookDiscount,
  async (req, res) => {
    try {
      const updatedBook = await Book.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      if (!updatedBook)
        return res.status(404).json({ message: "Không tìm thấy sách" });
      res.json({ message: "Cập nhật thành công", data: updatedBook });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

/**
 * @route   DELETE /api/books/:id
 * @desc    Xóa sách
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("books", "delete"),
  async (req, res) => {
    try {
      const deletedBook = await Book.findByIdAndDelete(req.params.id);
      if (!deletedBook)
        return res.status(404).json({ message: "Không tìm thấy sách" });
      res.json({ message: "Xóa sách thành công" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

export default router;
