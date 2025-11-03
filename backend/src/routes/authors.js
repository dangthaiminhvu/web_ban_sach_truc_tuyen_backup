import express from "express";
import Author from "../models/Author.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/authors
 * @desc    Lấy danh sách tất cả tác giả
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const authors = await Author.find();
    res
      .status(200)
      .json({ success: true, count: authors.length, data: authors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/authors/:id
 * @desc    Lấy chi tiết 1 tác giả
 * @access  Public
 */
router.get("/:id", async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tác giả" });
    res.status(200).json({ success: true, data: author });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/authors
 * @desc    Tạo mới tác giả
 * @access  ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const newAuthor = new Author(req.body);
    await newAuthor.save();
    res.status(201).json({
      success: true,
      message: "Tạo tác giả thành công",
      data: newAuthor,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo tác giả",
      error: err.message,
    });
  }
});

/**
 * @route   PUT /api/authors/:id
 * @desc    Cập nhật thông tin tác giả
 * @access  ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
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
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
  }
});

/**
 * @route   DELETE /api/authors/:id
 * @desc    Xóa tác giả
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedAuthor = await Author.findByIdAndDelete(req.params.id);
    if (!deletedAuthor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tác giả" });
    res.status(200).json({ success: true, message: "Xóa tác giả thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
