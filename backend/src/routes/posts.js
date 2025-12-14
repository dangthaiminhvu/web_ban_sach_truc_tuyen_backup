import express from "express";
import Post from "../models/Post.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import { createUniqueSlugMiddleware } from "../middlewares/postSlugMiddleware.js";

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

    // Build filters array and combine later so we don't lose other criteria
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // Search text fields (global search)
    if (search) {
      filters.push({
        $or: [
          { title: { $regex: search, $options: "i" } },
          { content: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Specific column filters
    if (title) {
      filters.push({ title: { $regex: title, $options: "i" } });
    }

    if (slug) {
      filters.push({ slug: { $regex: slug, $options: "i" } });
    }

    if (status) {
      filters.push({ status: status.toUpperCase() });
    }

    if (type) {
      filters.push({ type: type });
    }

    // Range numeric / date filters helper
    const addRangeFilterToFilters = (field, min, max, isRating = false) => {
      if (min || max) {
        const range = {};
        if (min) range.$gte = isRating ? parseFloat(min) : new Date(min);
        if (max) range.$lte = isRating ? parseFloat(max) : new Date(max);
        const obj = {};
        obj[field] = range;
        filters.push(obj);
      }
    };

    addRangeFilterToFilters("createdAt", minCreatedAt, maxCreatedAt, false);
    addRangeFilterToFilters("updatedAt", minUpdatedAt, maxUpdatedAt, false);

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

    // Column-specific filters
    if (authorName) {
      filters.push({
        "author.username": { $regex: authorName, $options: "i" },
      });
    }

    // Combine into matchStage
    if (filters.length > 0) {
      if (filters.length === 1) matchStage.$match = filters[0];
      matchStage.$and = filters;
    }

    const result = await Post.aggregate([
      ...lookupStages,
      { $match: matchStage.$and ? { $and: matchStage.$and } : {} },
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
 * @route   GET /api/posts/trash/deleted
 * @desc    Lấy danh sách bài viết trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("posts", "read"),
  async (req, res) => {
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

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      if (search) {
        preLookupFilters.push({
          $or: [
            { title: { $regex: search, $options: "i" } },
            { content: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (title) {
        preLookupFilters.push({ title: { $regex: title, $options: "i" } });
      }

      if (slug) {
        preLookupFilters.push({ slug: { $regex: slug, $options: "i" } });
      }

      if (status) {
        preLookupFilters.push({ status: status.toUpperCase() });
      }

      if (type) {
        preLookupFilters.push({ type: type });
      }

      const addRange = (field, min, max) => {
        if (min || max) {
          const range = {};
          if (min) range.$gte = new Date(min);
          if (max) range.$lte = new Date(max);
          preLookupFilters.push({ [field]: range });
        }
      };

      addRange("createdAt", minCreatedAt, maxCreatedAt);
      addRange("updatedAt", minUpdatedAt, maxUpdatedAt);

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (authorName) {
        postLookupFilters.push({
          $or: [
            { "author.firstName": { $regex: authorName, $options: "i" } },
            { "author.lastName": { $regex: authorName, $options: "i" } },
            { "author.username": { $regex: authorName, $options: "i" } },
          ],
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        { $match: preMatch },
        {
          $lookup: {
            from: "accounts",
            localField: "authorId",
            foreignField: "_id",
            as: "author",
          },
        },
        { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Post.aggregate(pipeline);
      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác bài viết`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route GET /api/posts/slug/:slug
 * @desc Lấy chi tiết bài viết theo Slug (Chính xác)
 */
router.get("/slug/:slug", async (req, res) => {
  try {
    const { slug } = req.params;

    // Tìm chính xác slug vì dữ liệu trong DB đã được chuẩn hóa
    const post = await Post.findOne({
      slug: slug,
      status: "PUBLISHED",
    }).populate("authorId", "firstName lastName username email");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bài viết",
      });
    }
    res.status(200).json({ success: true, data: post });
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
  createUniqueSlugMiddleware(Post, "title"),
  async (req, res) => {
    try {
      const { title, slug, content, thumbnailUrl, status, type } = req.body;

      // ⛔ Giữ nguyên cấu trúc cũ nhưng sửa validation:
      if (!title)
        return res.status(400).json({
          success: false,
          message: "Thiếu dữ liệu bắt buộc: title",
        });

      const newPost = new Post({
        title,
        slug, // slug đã được auto tạo ở middleware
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
router.put(
  "/:id",
  verifyToken,
  createUniqueSlugMiddleware(Post, "title"),
  async (req, res) => {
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

      const updatedPost = await Post.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
        }
      );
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
  }
);

/**
 * @route   PATCH /api/posts/restore/:id
 * @desc    Khôi phục bài viết
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Logic check quyền thủ công (giữ nguyên style của bạn)
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "posts"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    const post = await Post.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!post)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    res.json({ success: true, message: "Đã khôi phục bài viết", data: post });
    await logService.info(
      `User ${req.user.username} khôi phục bài viết ${post._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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

    await Post.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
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
