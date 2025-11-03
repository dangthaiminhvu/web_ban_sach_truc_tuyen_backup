import express from "express";
import Post from "../models/Post.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route GET /api/posts
 * @desc Lấy tất cả bài viết
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("authorId", "firstName lastName email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/posts/:id
 * @desc Lấy chi tiết 1 bài viết
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate(
      "authorId",
      "firstName lastName email"
    );
    if (!post)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route POST /api/posts
 * @desc Tạo mới bài viết
 * @access ADMIN
 */
router.post("/", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const { title, slug, content, thumbnailUrl, status } = req.body;
    if (!title || !slug)
      return res.status(400).json({
        success: false,
        message: "Thiếu dữ liệu bắt buộc: title, slug",
      });

    const newPost = new Post({
      title,
      slug,
      content,
      thumbnailUrl,
      status,
      authorId: req.user._id,
    });

    await newPost.save();
    res.status(201).json({
      success: true,
      message: "Tạo bài viết thành công",
      data: newPost,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route PUT /api/posts/:id
 * @desc Cập nhật bài viết
 * @access ADMIN
 */
router.put("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!updatedPost)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    res.status(200).json({
      success: true,
      message: "Cập nhật bài viết thành công",
      data: updatedPost,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/posts/:id
 * @desc Xóa bài viết
 * @access ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedPost = await Post.findByIdAndDelete(req.params.id);
    if (!deletedPost)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });
    res.status(200).json({ success: true, message: "Xóa bài viết thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
