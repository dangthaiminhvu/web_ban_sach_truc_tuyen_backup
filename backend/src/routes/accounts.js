import express from "express";
import Account from "../models/Account.js";
import verifyToken from "../middlewares/verifyToken.js";
import requireRole from "../middlewares/requireRole.js";

const router = express.Router();

/**
 * @route   GET /api/accounts
 * @desc    Lấy danh sách tất cả tài khoản
 * @access  ADMIN và MANAGER
 */
router.get(
  "/",
  verifyToken,
  requireRole(["ADMIN", "MANAGER"]),
  async (req, res) => {
    try {
      // Phân trang
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      // Lọc theo role hoặc status nếu có
      const filter = {};
      if (req.query.role) filter.role = req.query.role;
      if (req.query.status) filter.status = req.query.status;

      const total = await Account.countDocuments(filter);
      const accounts = await Account.find(filter)
        .select("-password")
        .sort({ createdAt: -1 }) // mới nhất lên đầu
        .skip(skip)
        .limit(limit);

      res.status(200).json({
        success: true,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        data: accounts,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/accounts/:id
 * @desc    Lấy chi tiết 1 tài khoản
 * @access  ADMIN, MANAGER or self
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id).select("-password");
    if (!account)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    // Kiểm tra quyền: admin hoặc chính user
    if (
      req.user.role !== "ADMIN" &&
      req.user.role !== "MANAGER" &&
      req.user._id.toString() !== account._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({ success: true, data: account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/accounts
 * @desc    Tạo tài khoản mới
 * @access  ADMIN, MANAGER
 */
router.post(
  "/",
  verifyToken,
  requireRole(["ADMIN", "MANAGER"]),
  async (req, res) => {
    try {
      const { username, password, email, role } = req.body;
      if (!username || !password || !email) {
        return res
          .status(400)
          .json({ success: false, message: "Thiếu thông tin bắt buộc" });
      }

      const newAccount = new Account(req.body);
      await newAccount.save();
      res.status(201).json({
        success: true,
        message: "Tạo tài khoản thành công",
        data: newAccount,
      });
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo tài khoản",
        error: err.message,
      });
    }
  }
);

/**
 * @route   PUT /api/accounts/:id
 * @desc    Cập nhật thông tin tài khoản
 * @access  ADMIN, MANAGER or self
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    // Kiểm tra quyền: admin hoặc chính user
    if (
      req.user.role !== "ADMIN" &&
      req.user.role !== "MANAGER" &&
      req.user._id.toString() !== account._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    const updatedAccount = await Account.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select("-password");
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedAccount,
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
 * @route   DELETE /api/accounts/:id
 * @desc    Xóa tài khoản
 * @access  ADMIN
 */
router.delete("/:id", verifyToken, requireRole(["ADMIN"]), async (req, res) => {
  try {
    const deletedAccount = await Account.findByIdAndDelete(req.params.id);
    if (!deletedAccount)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    res
      .status(200)
      .json({ success: true, message: "Xóa tài khoản thành công" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
  }
});

export default router;
