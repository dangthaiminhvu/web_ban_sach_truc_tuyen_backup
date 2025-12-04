import express from "express";
import Review from "../models/Review.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/reviews
 * @desc Lấy danh sách tất cả đánh giá
 * @access Public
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

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [{ comment: { $regex: search, $options: "i" } }];
    }
    if (comment) matchStage.comment = { $regex: comment, $options: "i" };

    // Range numeric filters helper
    const addRangeFilter = (field, min, max) => {
      if (min || max) {
        matchStage[field] = {};
        if (min)
          matchStage[field].$gte =
            field === "rating" ? parseFloat(min) : new Date(min);
        if (max)
          matchStage[field].$lte =
            field === "rating" ? parseFloat(max) : new Date(max);
      }
    };

    addRangeFilter("rating", minRating, maxRating);
    addRangeFilter("createdAt", minCreatedAt, maxCreatedAt);
    addRangeFilter("updatedAt", minUpdatedAt, maxUpdatedAt);

    // Lookup stages
    const lookups = [
      {
        from: "books",
        localField: "bookId",
        foreignField: "_id",
        as: "book",
      },
      {
        from: "accounts",
        localField: "accountId",
        foreignField: "_id",
        as: "account",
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
        $or: [{ comment: { $regex: search, $options: "i" } }],
      });
    }

    // column filters
    if (bookTitle)
      filters.push({
        "book.title": { $regex: bookTitle, $options: "i" },
      });
    if (accountName)
      filters.push({
        $or: [{ "account.userName": { $regex: accountName, $options: "i" } }],
      });

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Review.aggregate([
      ...lookupStages,
      { $match: matchStage },
      { $sort: { orderDate: -1 } },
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
    await logService.error(`Lỗi khi xem danh sách đánh giá`, null, {
      error: err.message,
    });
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
    await logService.info(
      `User ${req.user?.username || "Guest"} xem chi tiết đánh giá ${
        req.params.id
      }`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username || "Guest"} xem chi tiết đánh giá ${
        req.params.id
      }`,
      req.user?._id ?? null,
      { error: err.message }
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

    await review.deleteOne();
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
      { error: err.message }
    );
  }
});

export default router;
