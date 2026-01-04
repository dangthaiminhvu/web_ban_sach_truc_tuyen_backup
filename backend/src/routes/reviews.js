import express from "express";
import Review from "../models/Review.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import checkVerified from "../middlewares/checkVerified.js";

const router = express.Router();
/**
 * @route   GET /api/reviews
 * @desc    Lấy danh sách đánh giá + filter cực mạnh (tối ưu index)
 * @access  Public
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      comment,
      bookTitle,
      accountName,
      minRating,
      maxRating,
      minCreatedAt,
      maxCreatedAt,
      minUpdatedAt,
      maxUpdatedAt,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Filter TRƯỚC lookup (chỉ dùng field gốc của Review) → dùng được index ===
    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    // Global search trên comment (field gốc)
    if (search) {
      preLookupFilters.push({
        comment: { $regex: search, $options: "i" },
      });
    }

    if (comment) {
      preLookupFilters.push({
        comment: { $regex: comment, $options: "i" },
      });
    }

    // Range filters (rating, createdAt, updatedAt là field gốc → để trước)
    const addRange = (field, min, max, isRating = false) => {
      if (min !== undefined || max !== undefined) {
        const range = {};
        if (min !== undefined)
          range.$gte = isRating ? parseFloat(min) : new Date(min);
        if (max !== undefined)
          range.$lte = isRating ? parseFloat(max) : new Date(max);
        preLookupFilters.push({ [field]: range });
      }
    };

    addRange("rating", minRating, maxRating, true);
    addRange("createdAt", minCreatedAt, maxCreatedAt);
    addRange("updatedAt", minUpdatedAt, maxUpdatedAt);

    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Filter SAU lookup (dùng field từ book và account) ===
    const postLookupFilters = [];

    // Search toàn cục trên book.title và account.username
    if (search) {
      postLookupFilters.push({
        $or: [
          { "book.title": { $regex: search, $options: "i" } },
          { "account.username": { $regex: search, $options: "i" } },
        ],
      });
    }

    if (bookTitle) {
      postLookupFilters.push({
        "book.title": { $regex: bookTitle, $options: "i" },
      });
    }

    if (accountName) {
      postLookupFilters.push({
        "account.username": { $regex: accountName, $options: "i" },
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    // === 3. Pipeline ===
    const pipeline = [
      // Lọc trước → dùng index → siêu nhanh
      { $match: preMatch },

      // Lookup book + account
      {
        $lookup: {
          from: "books",
          localField: "bookId",
          foreignField: "_id",
          as: "book",
        },
      },
      { $unwind: { path: "$book", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "accounts",
          localField: "accountId",
          foreignField: "_id",
          as: "account",
        },
      },
      { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },

      // Lọc sau lookup
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      // Sắp xếp
      { $sort: { createdAt: -1 } },

      // Phân trang
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    const result = await Review.aggregate(pipeline);
    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách đánh giá`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/reviews/trash/deleted
 * @desc    Lấy danh sách đánh giá trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("reviews", "read"),
  async (req, res) => {
    try {
      const {
        search,
        comment,
        bookTitle,
        accountName,
        minRating,
        maxRating,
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
          comment: { $regex: search, $options: "i" },
        });
      }

      if (comment) {
        preLookupFilters.push({
          comment: { $regex: comment, $options: "i" },
        });
      }

      const addRange = (field, min, max, isRating = false) => {
        if (min !== undefined || max !== undefined) {
          const range = {};
          if (min !== undefined)
            range.$gte = isRating ? parseFloat(min) : new Date(min);
          if (max !== undefined)
            range.$lte = isRating ? parseFloat(max) : new Date(max);
          preLookupFilters.push({ [field]: range });
        }
      };

      addRange("rating", minRating, maxRating, true);
      addRange("createdAt", minCreatedAt, maxCreatedAt);
      addRange("updatedAt", minUpdatedAt, maxUpdatedAt);

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (search) {
        postLookupFilters.push({
          $or: [
            { "book.title": { $regex: search, $options: "i" } },
            { "account.username": { $regex: search, $options: "i" } },
          ],
        });
      }

      if (bookTitle) {
        postLookupFilters.push({
          "book.title": { $regex: bookTitle, $options: "i" },
        });
      }

      if (accountName) {
        postLookupFilters.push({
          $or: [
            { "account.firstName": { $regex: accountName, $options: "i" } },
            { "account.lastName": { $regex: accountName, $options: "i" } },
            { "account.username": { $regex: accountName, $options: "i" } },
          ],
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        { $match: preMatch },
        {
          $lookup: {
            from: "books",
            localField: "bookId",
            foreignField: "_id",
            as: "book",
          },
        },
        { $unwind: { path: "$book", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "accounts",
            localField: "accountId",
            foreignField: "_id",
            as: "account",
          },
        },
        { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Review.aggregate(pipeline);
      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác đánh giá`, req.user?._id, {
        error: err.stack,
      });
    }
  }
);

/**
 * @route   GET /api/reviews/book/:bookId
 * @desc    Lấy danh sách đánh giá của một cuốn sách cụ thể
 * @access  Public
 */
router.get("/book/:bookId", async (req, res) => {
  try {
    const { bookId } = req.params;

    // Lấy tất cả review chưa bị xóa của sách này
    const reviews = await Review.find({
      bookId,
      isDeleted: false,
    })
      .populate("accountId", "username firstName lastName avatarUrl") // Lấy thông tin người dùng để hiển thị
      .sort({ createdAt: -1 }); // Mới nhất lên đầu

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/reviews/:id
 * @desc Lấy chi tiết 1 đánh giá
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const review = await Review.findById(req.params.id)
      .populate("bookId", "title")
      .populate("accountId", "firstName lastName");
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đánh giá" });
    res.status(200).json({ success: true, data: review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username || "Guest"} xem chi tiết đánh giá ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.stack }
    );
  }
});

/**
 * @route POST /api/reviews
 * @desc Tạo mới đánh giá
 * @access Phụ thuộc permission "create" của resource "reviews"
 */
router.post(
  "/",
  verifyToken,
  checkVerified,
  checkPermission("reviews", "create"),
  async (req, res) => {
    try {
      const { accountId, bookId, rating, comment } = req.body;
      if (!bookId || !accountId || !rating) {
        return res.status(400).json({
          success: false,
          message: "Thiếu dữ liệu bắt buộc: bookId, rating, account",
        });
      }

      const newReview = new Review({
        bookId,
        accountId,
        rating,
        comment,
      });
      await newReview.save();
      res.status(201).json({
        success: true,
        message: "Tạo đánh giá thành công",
        data: newReview,
      });
      await logService.info(
        `User ${req.user.username} tạo đánh giá ${newReview._id} cho sách ${bookId}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo đánh giá cho sách ${bookId}`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route PUT /api/reviews/:id
 * @desc Cập nhật đánh giá
 * @access Owner hoặc dựa trên permission "update"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đánh giá" });

    // Nếu không phải owner hoặc admin, kiểm tra permission
    if (
      req.user.role.name !== "ADMIN" &&
      review.accountId.toString() !== req.user._id.toString()
    ) {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "reviews"
      )?.update;
      if (!canUpdate)
        return res.status(403).json({
          success: false,
          message: "Không có quyền cập nhật đánh giá này",
        });
    }

    review.rating = req.body.rating ?? review.rating;
    review.comment = req.body.comment ?? review.comment;
    await review.save();

    res.status(200).json({
      success: true,
      message: "Cập nhật đánh giá thành công",
      data: review,
    });
    await logService.info(
      `User ${req.user.username} cập nhật đánh giá ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật đánh giá ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route   PATCH /api/reviews/restore/:id
 * @desc    Khôi phục đánh giá
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.id,
      isDeleted: true,
    });
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    // Check quyền: Admin hoặc Chính chủ mới được khôi phục
    if (
      req.user.role.name !== "ADMIN" &&
      review.accountId.toString() !== req.user._id.toString()
    ) {
      // Nếu không phải chính chủ, check quyền update của role
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "reviews"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    // Thực hiện khôi phục
    review.isDeleted = false;
    review.deletedAt = null;
    await review.save();

    res.json({ success: true, message: "Đã khôi phục đánh giá", data: review });
    await logService.info(
      `User ${req.user.username} khôi phục đánh giá ${review._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/reviews/:id
 * @desc Xóa đánh giá
 * @access Owner hoặc dựa trên permission "delete"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy đánh giá" });

    if (
      req.user.role.name !== "ADMIN" &&
      review.accountId.toString() !== req.user._id.toString()
    ) {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "reviews"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không có quyền xóa đánh giá này" });
    }

    review.isDeleted = true;
    review.deletedAt = new Date();
    await review.save();

    res.status(200).json({ success: true, message: "Xóa đánh giá thành công" });
    await logService.info(
      `User ${req.user.username} xóa đánh giá ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa đánh giá ${req.params.id}`,
      req.user?._id,
      { error: err.stack }
    );
  }
});

export default router;
