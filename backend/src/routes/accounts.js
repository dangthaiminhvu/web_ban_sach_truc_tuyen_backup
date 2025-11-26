import express from "express";
import Account from "../models/Account.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/accounts
 * @desc    Lấy danh sách tất cả tài khoản
 * @access  Người dùng có quyền read accounts
 */
router.get(
  "/",
  verifyToken,
  checkPermission("accounts", "read"),
  async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const skip = (page - 1) * limit;

      const filter = {};
      if (req.query.role) filter.role = req.query.role;
      if (req.query.status) filter.status = req.query.status;

      const total = await Account.countDocuments(filter);
      const accounts = await Account.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("role");

      await logService.info(
        `User ${req.user.username} xem danh sách accounts`,
        req.user._id,
        {
          page,
          limit,
          filter: req.query,
        }
      );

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
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách account ${req.params.id}`,
        req.user?._id,
        {
          error: err.message,
        }
      );
    }
  }
);

/**
 * @route   GET /api/accounts/:id
 * @desc    Lấy chi tiết 1 tài khoản
 * @access  Người dùng có quyền read accounts hoặc self
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id).select("-password");
    if (!account)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    // Nếu không phải self, kiểm tra quyền read
    if (req.user._id.toString() !== account._id.toString()) {
      const hasPermission = req.user.role.permissions.find(
        (p) => p.resource === "accounts"
      )?.read;
      if (!hasPermission) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }
    }

    await logService.info(
      `User ${req.user.username} xem account ${account.username}`,
      req.user._id,
      {
        accountId: account._id,
      }
    );

    res.status(200).json({ success: true, data: account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} xem account`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   POST /api/accounts
 * @desc    Tạo tài khoản mới
 * @access  Người dùng có quyền create accounts
 */
router.post(
  "/",
  verifyToken,
  checkPermission("accounts", "create"),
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

      await logService.info(
        `User ${req.user.username} tạo account ${newAccount.username}`,
        req.user._id,
        {
          accountId: newAccount._id,
        }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo tài khoản",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user.username} tạo account`,
        req.user?._id,
        {
          error: err.message,
        }
      );
    }
  }
);

/**
 * @route   PUT /api/accounts/:id
 * @desc    Cập nhật thông tin tài khoản
 * @access  Người dùng có quyền update accounts hoặc self
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const account = await Account.findById(req.params.id);
    if (!account)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    // Nếu không phải self, kiểm tra quyền update
    if (req.user._id.toString() !== account._id.toString()) {
      const hasPermission = req.user.role.permissions.find(
        (p) => p.resource === "accounts"
      )?.update;
      if (!hasPermission) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }
    }

    const updatedAccount = await Account.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).select("-password");

    await logService.info(
      `User ${req.user.username} cập nhật account ${updatedAccount.username}`,
      req.user._id,
      {
        accountId: updatedAccount._id,
        changes: req.body,
      }
    );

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
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật account ${req.params.id}`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   DELETE /api/accounts/:id
 * @desc    Xóa tài khoản
 * @access  Người dùng có quyền delete accounts
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("accounts", "delete"),
  async (req, res) => {
    try {
      const deletedAccount = await Account.findByIdAndDelete(req.params.id);
      if (!deletedAccount)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tài khoản" });

      res
        .status(200)
        .json({ success: true, message: "Xóa tài khoản thành công" });

      await logService.info(
        `User ${req.user.username} xóa account ${deletedAccount.username}`,
        req.user._id,
        {
          accountId: deletedAccount._id,
        }
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });

      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa account ${req.params.id}`,
        req.user?._id,
        {
          error: err.message,
        }
      );
    }
  }
);

export default router;
