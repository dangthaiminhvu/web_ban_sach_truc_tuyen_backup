import express from "express";
import BookType from "../models/BookType.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import { generateBookTypeSlug } from "../middlewares/bookTypeSlugMiddleware.js";

const router = express.Router();

/**
 * @route   GET /api/book-types
 * @desc    Lấy danh sách loại sách + hỗ trợ tìm tên cha + search tiếng Việt chuẩn
 */
router.get("/", async (req, res) => {
  try {
    const { search, parentName } = req.query;
    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Filter TRƯỚC lookup (Chỉ lọc các field tĩnh khác nếu có, KHÔNG lọc search ở đây) ===
    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Filter SAU lookup (Xử lý Search Logic ở đây) ===
    const postLookupFilters = [];

    // LOGIC QUAN TRỌNG: Search Tên MÌNH hoặc Tên CHA
    if (search) {
      postLookupFilters.push({
        $or: [
          { name: { $regex: search, $options: "i" } }, // Tìm trong tên loại sách
          { "parent.name": { $regex: search, $options: "i" } }, // Tìm trong tên loại cha
        ],
      });
    }

    // Filter riêng cho parentName (nếu dùng dropdown chọn cha riêng biệt)
    if (parentName) {
      postLookupFilters.push({
        "parent.name": { $regex: parentName, $options: "i" },
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    // === 3. Pipeline ===
    const pipeline = [
      // Bước 1: Lọc sơ bộ (nếu có)
      ...(Object.keys(preMatch).length > 0 ? [{ $match: preMatch }] : []),

      // Bước 2: Join với bảng cha để lấy thông tin parent
      {
        $lookup: {
          from: "booktypes", // Tên collection trong DB (thường là số nhiều, viết thường)
          localField: "parent",
          foreignField: "_id",
          as: "parent",
        },
      },
      { $unwind: { path: "$parent", preserveNullAndEmptyArrays: true } },

      // Bước 3: Áp dụng Search (Name OR ParentName) sau khi đã có field parent
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      // Bước 4: Sắp xếp
      { $sort: { createdAt: -1 } },

      // Bước 5: Phân trang & Đếm tổng
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    // QUAN TRỌNG: Thêm collation tiếng Việt để fix lỗi tìm chữ "ư", "ơ", "đ"...
    const result = await BookType.aggregate(pipeline).collation({
      locale: "vi",
      strength: 1,
    });

    const total = result[0]?.metadata[0]?.total || 0;
    const totalPages = Math.ceil(total / pageSize);

    res.status(200).json({
      success: true,
      page,
      pageSize,
      totalCount: total,
      totalPages,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem danh sách loại sách`,
      req.user?._id ?? null,
      { error: err.message, stack: err.stack }
    );
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/book-types/parent
 * @desc    Lấy theo những thứ có cùng thể loại cha
 */
router.get("/parents", async (req, res) => {
  try {
    const parents = await BookType.find({ parent: null })
      .populate("parent", "name")
      .limit(7)
      .lean();
    res.json({ success: true, data: parents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${
        req.user?.username ?? "Guest"
      } xem danh sách loại sách cha`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

router.get("/tree", async (req, res) => {
  try {
    const types = await BookType.find().lean();

    // Dùng Map để tránh lỗi cú pháp kiểu TypeScript và tăng hiệu năng
    const map = new Map();
    types.forEach((t) => {
      map.set(String(t._id), { ...t, children: [] });
    });

    const tree = [];
    types.forEach((t) => {
      const id = String(t._id);
      // t.parent có thể là ObjectId hoặc null
      const parentId = t.parent ? String(t.parent) : null;

      if (parentId && map.has(parentId)) {
        map.get(parentId).children.push(map.get(id));
      } else {
        tree.push(map.get(id));
      }
    });

    res.json({ success: true, data: tree });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/book-types/trash/deleted
 * @desc    Lấy danh sách loại sách trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("book-types", "read"),
  async (req, res) => {
    try {
      const { search, parentName } = req.query;
      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (search) {
        postLookupFilters.push({
          $or: [
            { name: { $regex: search, $options: "i" } },
            { "parent.name": { $regex: search, $options: "i" } },
          ],
        });
      }

      if (parentName) {
        postLookupFilters.push({
          "parent.name": { $regex: parentName, $options: "i" },
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        ...(Object.keys(preMatch).length > 0 ? [{ $match: preMatch }] : []),
        {
          $lookup: {
            from: "booktypes",
            localField: "parent",
            foreignField: "_id",
            as: "parent",
          },
        },
        { $unwind: { path: "$parent", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await BookType.aggregate(pipeline).collation({
        locale: "vi",
        strength: 1,
      });

      const total = result[0]?.metadata[0]?.total || 0;
      const totalPages = Math.ceil(total / pageSize);

      res.status(200).json({
        success: true,
        page,
        pageSize,
        totalCount: total,
        totalPages,
        data: result[0].data || [],
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác loại sách`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/book-types/by-slug/:slug
 * @desc    Lấy chi tiết loại sách theo slug
 */
router.get("/by-slug/:slug", async (req, res) => {
  try {
    const bookType = await BookType.findOne({ slug: req.params.slug });
    if (!bookType)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy loại sách" });
    res.status(200).json({ success: true, data: bookType });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${
        req.user?.username ?? "Guest"
      } xem chi tiết loại sách theo slug ${req.params.slug}`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   GET /api/book-types/:id
 * @desc    Lấy chi tiết 1 loại sách
 */
router.get("/:id", async (req, res) => {
  try {
    const bookType = await BookType.findById(req.params.id);
    if (!bookType)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy loại sách" });
    res.status(200).json({ success: true, data: bookType });
    await logService.info(
      `User ${req.user?.username ?? "Guest"} xem chi tiết loại sách ${
        req.params.id
      }`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username ?? "Guest"} xem chi tiết loại sách ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route   POST /api/book-types
 * @desc    Tạo mới loại sách
 */
router.post(
  "/",
  verifyToken,
  checkPermission("book-types", "create"),
  generateBookTypeSlug,
  async (req, res) => {
    try {
      const newBookType = new BookType(req.body);
      await newBookType.save();

      res.status(201).json({
        success: true,
        message: "Tạo loại sách thành công",
        data: newBookType,
      });

      await logService.info(
        `User ${req.user.username} tạo loại sách ${newBookType._id}`,
        req.user._id,
        { name: newBookType.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo loại sách",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo loại sách`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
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
      const existing = await BookType.findById(req.params.id);
      if (!existing)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy loại sách" });

      let updates = req.body;
      if (updates.name && updates.name !== existing.name) {
        updates.slug = await generateUniqueSlug(updates.name, req.params.id);
      }

      const updatedBookType = await BookType.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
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
      await logService.info(
        `User ${req.user.username} cập nhật loại sách ${updatedBookType._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật loại sách ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/book-types/restore/:id
 * @desc    Khôi phục loại sách
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("book-types", "update"),
  async (req, res) => {
    try {
      const type = await BookType.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!type)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({
        success: true,
        message: "Đã khôi phục loại sách",
        data: type,
      });
      await logService.info(
        `User ${req.user.username} khôi phục loại sách ${type._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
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
      const deletedBookType = await BookType.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
      if (!deletedBookType)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy loại sách" });
      res
        .status(200)
        .json({ success: true, message: "Xóa loại sách thành công" });
      await logService.info(
        `User ${req.user.username} xóa loại sách ${deletedBookType._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa loại sách ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
