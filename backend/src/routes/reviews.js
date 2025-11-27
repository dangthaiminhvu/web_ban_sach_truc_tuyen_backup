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
    const reviews = await Review.find()
      .populate("bookId", "title")
      .populate("accountId", "firstName lastName");
    res
      .status(200)
      .json({ success: true, count: reviews.length, data: reviews });
    await logService.info(
      `User ${req.user?.username || "Guest"} xem danh sách đánh giá`,
      req.user?._id ?? null
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username || "Guest"} xem danh sách đánh giá`,
      req.user?._id ?? null,
      { error: err.message }
    );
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
      const { bookId, rating, comment } = req.body;
      if (!bookId || !rating) {
        return res.status(400).json({
          success: false,
          message: "Thiếu dữ liệu bắt buộc: bookId, rating",
        });
      }

      const newReview = new Review({
        bookId,
        accountId: req.user._id,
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
      req.user.role !== "ADMIN" &&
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
      req.user.role !== "ADMIN" &&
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
