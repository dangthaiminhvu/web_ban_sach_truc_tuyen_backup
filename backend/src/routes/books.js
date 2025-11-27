import express from "express";
import mongoose from "mongoose";
import Book from "../models/Book.js";
import logService from "../services/logService.js";
import BookType from "../models/BookType.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import applyBookDiscount from "../middlewares/applyBookDiscount.js";

const router = express.Router();

/**
 * @route   GET /api/books
 * @desc    Lấy danh sách tất cả sách
 * @access  Phụ thuộc permission "read" của resource "books"
 */
router.get("/", async (req, res) => {
  try {
    // Lấy page & pageSize từ query, mặc định page=0, pageSize=10
    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Đếm tổng số sách
    const totalCount = await Book.countDocuments();

    // Lấy sách theo page
    const books = await Book.find()
      .skip(page * pageSize)
      .limit(pageSize)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name");

    res.status(200).json({
      success: true,
      totalCount, // tổng số sách
      data: books, // chỉ page hiện tại
    });

    await logService.info(
      `${req.user?.username ?? "Guest"} xem danh sách sách`,
      req.user?._id ?? null,
      { page, pageSize, count: books.length }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem danh sách sách`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   GET /api/books/:id
 * @desc    Lấy chi tiết 1 sách
 */
router.get("/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name");

    if (!book) return res.status(404).json({ message: "Không tìm thấy sách" });
    res.json(book);
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem chi tiết sách ${book._id}`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết sách ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   // GET /api/books/by-type/:typeId
 * @desc    Lấy sách theo thể loại
 */
router.get("/by-type/:typeId", async (req, res) => {
  try {
    const { typeId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const books = await Book.find({ bookTypeId: typeId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name");

    res.json({ success: true, data: books });
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem sách theo thể loại ${
        req.params.typeId ?? null
      }`,
      req.user?._id ?? null,
      { count: books.length }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem sách theo thể loại ${
        req.params.typeId ?? null
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   GET /api/books/by-parent-type/:parentTypeId?limit=12
 * @desc    Lấy sách theo loại cha: tìm loại con rồi lấy sách có bookTypeId ∈ childTypeIds
 */
router.get("/by-parent-type/:parentTypeId", async (req, res) => {
  try {
    const { parentTypeId } = req.params;
    const limit = Number(req.query.limit ?? 12);

    // Lấy các loại con theo ObjectId cha
    const childTypes = await BookType.find({
      parent: new mongoose.Types.ObjectId(parentTypeId),
    })
      .select("_id name")
      .lean();

    const childTypeIds = childTypes.map((t) => t._id); // ObjectId[]

    if (childTypeIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Không có loại con nào thuộc cha này",
        data: [],
      });
    }

    const books = await Book.find({ bookTypeId: { $in: childTypeIds } })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("authorId", "firstName lastName")
      .populate("publisherId", "name")
      .populate("bookTypeId", "name")
      .lean();
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem sách theo loại cha ${
        req.params.parentTypeId ?? null
      }`,
      req.user?._id ?? null,
      { count: books.length }
    );
    return res
      .status(200)
      .json({ success: true, count: books.length, data: books });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem sách theo loại cha ${
        req.params.parentTypeId
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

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
      await logService.info(
        `User ${req.user.username} tạo sách ${newBook._id}`,
        req.user._id,
        { title: newBook.title }
      );
    } catch (err) {
      res.status(400).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo sách`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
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
      await logService.info(
        `User ${req.user.username} cập nhật sách ${updatedBook._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật sách ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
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
      await logService.info(
        `User ${req.user.username} xóa sách ${deletedBook._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa sách ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
