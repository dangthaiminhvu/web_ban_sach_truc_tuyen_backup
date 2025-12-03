import express from "express";
import Post from "../models/Post.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/posts
 * @desc Lấy tất cả bài viết
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      title,
      slug,
      status,
      type,
      authorName,
      minCreatedAt,
      maxCreatedAt,
      minUpdatedAt,
      maxUpdatedAt,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { title: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }
    if (slug) matchStage.slug = { $regex: slug, $options: "i" };
    if (status) matchStage.status = status.toUpperCase();
    if (type) matchStage.type = type;

    // Range filters helper
    const addRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min) matchStage[field].$gte = new Date(min);
        if (max) matchStage[field].$lte = new Date(max);
      }
    };

    addRangeFilter("createdAt", minCreatedAt, maxCreatedAt);
    addRangeFilter("updatedAt", minUpdatedAt, maxUpdatedAt);

    // Lookup stages
    const lookups = [
      {
        from: "accounts",
        localField: "authorId",
        foreignField: "_id",
        as: "author",
      },
    ];

    const lookupStages = lookups.flatMap((l) => [
      { $lookup: l },
      { $unwind: { path: `$${l.as}`, preserveNullAndEmptyArrays: true } },
    ]);

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { content: { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    if (authorName)
      filters.push({
        $or: [
          { "author.firstName": { $regex: authorName, $options: "i" } },
          { "author.lastName": { $regex: authorName, $options: "i" } },
        ],
      });

    if (title) {
      filters.push({
        title: { $regex: title, $options: "i" },
      });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Post.aggregate([
      ...lookupStages,
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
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
    await logService.error(`Lỗi khi xem danh sách bài viết`, null, {
      error: err.message,
    });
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
    await logService.info(
      `User ${req.user?.username || "Guest"} xem chi tiết bài viết ${
        req.params.id
      }`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username || "Guest"} xem chi tiết bài viết ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route POST /api/posts
 * @desc Tạo mới bài viết
 * @access Phụ thuộc permission "create" của resource "posts"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("posts", "create"),
  async (req, res) => {
    try {
      const { title, slug, content, thumbnailUrl, status, type } = req.body;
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
        type,
        authorId: req.user._id,
      });

      await newPost.save();
      res.status(201).json({
        success: true,
        message: "Tạo bài viết thành công",
        data: newPost,
      });
      await logService.info(
        `User ${req.user.username} tạo bài viết ${newPost._id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo bài viết`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route PUT /api/posts/:id
 * @desc Cập nhật bài viết
 * @access Phụ thuộc permission "update" của resource "posts"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "posts"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedPost = await Post.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.status(200).json({
      success: true,
      message: "Cập nhật bài viết thành công",
      data: updatedPost,
    });
    await logService.info(
      `User ${req.user.username} cập nhật bài viết ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật bài viết ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route DELETE /api/posts/:id
 * @desc Xóa bài viết
 * @access Phụ thuộc permission "delete" của resource "posts"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy bài viết" });

    if (req.user.role.name !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "posts"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa bài viết thành công" });
    await logService.info(
      `User ${req.user.username} xóa bài viết ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa bài viết ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
