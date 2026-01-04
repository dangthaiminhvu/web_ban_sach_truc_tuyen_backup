import express from "express";
import mongoose from "mongoose";
import AccountVoucher from "../models/AccountVoucher.js";
import Voucher from "../models/Voucher.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import checkVerified from "../middlewares/checkVerified.js";

const router = express.Router();

/**
 * @route   GET /api/account-vouchers
 * @desc    Lấy danh sách các voucher đã được lưu (kết hợp thông tin Voucher và Account)
 * @access  Private (User xem của mình, Admin/Staff xem được hết)
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      // Filters cho AccountVoucher
      isUsedUp,

      // Filters để search thông tin bên trong Voucher
      voucherCode,
      voucherStatus,

      // Filters để search thông tin người dùng (cho Admin)
      username,
      email,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Xác định quyền hạn & Scope dữ liệu ===
    const matchStage = {};

    // Nếu không phải ADMIN/STAFF có quyền read, thì chỉ được xem của chính mình
    // Giả sử resource là "account_vouchers" hoặc dùng chung quyền logic
    const isAdminOrStaff = ["ADMIN", "STAFF"].includes(req.user.role.name);

    if (!isAdminOrStaff) {
      matchStage.accountId = new mongoose.Types.ObjectId(req.user._id);
    } else {
      // Nếu là Admin muốn lọc theo user cụ thể
      if (req.query.accountId) {
        matchStage.accountId = new mongoose.Types.ObjectId(req.query.accountId);
      }
    }

    // Filter cơ bản của bảng AccountVoucher
    if (isUsedUp !== undefined) matchStage.isUsedUp = isUsedUp === "true";

    // === 2. Pipeline Aggregation ===
    const pipeline = [
      { $match: matchStage }, // Lọc sơ bộ theo user/scope

      // Join với bảng Vouchers để lấy thông tin voucher
      {
        $lookup: {
          from: "vouchers",
          localField: "voucherId",
          foreignField: "_id",
          as: "voucher",
        },
      },
      { $unwind: "$voucher" }, // Bắt buộc phải có voucher

      // Join với bảng Accounts (nếu Admin cần xem ai đã lưu)
      {
        $lookup: {
          from: "accounts",
          localField: "accountId",
          foreignField: "_id",
          as: "account",
        },
      },
      { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },

      // === 3. Filter nâng cao sau khi Join (Search text,...) ===
      // Match các trường nằm trong bảng Voucher hoặc Account
    ];

    const postLookupMatch = {};

    // Filter theo Voucher info
    if (voucherCode) {
      postLookupMatch["voucher.code"] = { $regex: voucherCode, $options: "i" };
    }
    if (voucherStatus) {
      postLookupMatch["voucher.status"] = voucherStatus;
    }

    // Filter theo Account info (Cho Admin)
    if (username) {
      postLookupMatch["account.username"] = { $regex: username, $options: "i" };
    }
    if (email) {
      postLookupMatch["account.email"] = { $regex: email, $options: "i" };
    }

    // Nếu có filter sau lookup thì push vào pipeline
    if (Object.keys(postLookupMatch).length > 0) {
      pipeline.push({ $match: postLookupMatch });
    }

    // === 4. Sort, Skip, Limit (Pagination) ===
    pipeline.push(
      { $sort: { createdAt: -1 } }, // Mới lưu lên đầu
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [
            { $skip: page * pageSize },
            { $limit: pageSize },
            // Project để làm đẹp output, ẩn password user nếu cần
            {
              $project: {
                "account.password": 0,
                "account.role": 0,
              },
            },
          ],
        },
      }
    );

    const result = await AccountVoucher.aggregate(pipeline);
    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi xem danh sách voucher đã lưu`,
      req.user?._id,
      { error: err.stack }
    );
  }
});

/**
 * @route   POST /api/account-vouchers/give-to-user
 * @desc    ADMIN/STAFF cấp voucher cho một user cụ thể
 * @access  Private (Cần quyền create trên account_vouchers)
 */
router.post(
  "/give-to-user",
  verifyToken,
  // Admin sẽ được bypass, Staff cần có quyền create trên account_vouchers
  checkPermission("accounts", "update"),
  async (req, res) => {
    try {
      const { userId, voucherId } = req.body;

      // 1. Validate Input
      if (!userId || !voucherId) {
        return res.status(400).json({
          success: false,
          message: "Cần cung cấp userId và voucherId",
        });
      }

      // 2. Kiểm tra Voucher có tồn tại và hợp lệ không (Copy logic cũ sang)
      const voucher = await Voucher.findOne({
        _id: voucherId,
        isDeleted: false,
      });

      if (!voucher) {
        return res
          .status(404)
          .json({ success: false, message: "Voucher không tồn tại" });
      }

      if (voucher.status !== "ACTIVE" || !voucher.isActive) {
        return res.status(400).json({
          success: false,
          message: "Voucher này hiện không hoạt động",
        });
      }

      if (voucher.endDate && new Date() > new Date(voucher.endDate)) {
        return res
          .status(400)
          .json({ success: false, message: "Voucher đã hết hạn sử dụng" });
      }

      // 3. Kiểm tra User đó đã có voucher này chưa
      const existingSave = await AccountVoucher.findOne({
        accountId: userId, // Check theo userId được gửi lên
        voucherId,
      });

      if (existingSave) {
        return res.status(400).json({
          success: false,
          message: "Người dùng này đã sở hữu voucher này rồi",
        });
      }

      // 4. Trừ kho (Atomic Update)
      const updatedVoucher = await Voucher.findOneAndUpdate(
        {
          _id: voucherId,
          $expr: { $lt: ["$usedCount", "$quantity"] },
        },
        { $inc: { usedCount: 1 } },
        { new: true }
      );

      if (!updatedVoucher) {
        return res.status(400).json({
          success: false,
          message: "Voucher đã hết số lượng phát hành",
        });
      }

      // 5. Tạo bản ghi cho User đó
      const newAccountVoucher = new AccountVoucher({
        accountId: userId, // Gán cho userId mục tiêu
        voucherId,
        usedCount: 0,
        isUsedUp: false,
      });

      await newAccountVoucher.save();

      res.status(201).json({
        success: true,
        message: "Đã cấp voucher cho người dùng thành công",
        data: newAccountVoucher,
      });

      try {
        await logService.info(
          `Quản trị viên ${req.user?.username || "Admin"} đã cấp voucher ${
            voucher.code
          } cho user ID ${userId}`,
          req.user?._id,
          { targetUser: userId, voucherId: voucher._id }
        );
      } catch (logErr) {
        console.error("Lỗi LogService:", logErr.message);
      }
    } catch (err) {
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: err.message });
      }
      console.error(`Lỗi hệ thống: ${err.message}`);
    }
  }
);

/**
 * @route   POST /api/account-vouchers
 * @desc    Người dùng LƯU (Save) một voucher về kho của mình
 * @access  Private
 */
router.post("/", verifyToken, checkVerified, async (req, res) => {
  try {
    const { voucherId } = req.body;
    const accountId = req.user._id; // Lấy ID từ token người đăng nhập

    if (!voucherId) {
      return res
        .status(400)
        .json({ success: false, message: "Thiếu voucherId" });
    }

    // 1. Kiểm tra Voucher có tồn tại và hợp lệ không
    const voucher = await Voucher.findOne({
      _id: voucherId,
      isDeleted: false,
    });

    if (!voucher) {
      return res
        .status(404)
        .json({ success: false, message: "Voucher không tồn tại" });
    }

    if (voucher.status !== "ACTIVE" || !voucher.isActive) {
      return res
        .status(400)
        .json({ success: false, message: "Voucher này hiện không hoạt động" });
    }

    // Kiểm tra ngày hết hạn (nếu có endDate)
    if (voucher.endDate && new Date() > new Date(voucher.endDate)) {
      return res
        .status(400)
        .json({ success: false, message: "Voucher đã hết hạn sử dụng" });
    }

    // 2. Kiểm tra người dùng đã lưu voucher này chưa
    const existingSave = await AccountVoucher.findOne({
      accountId,
      voucherId,
      // Thêm dòng này để tìm cả voucher đã dùng rồi (tránh việc hook tự thêm false)
      isUsedUp: { $in: [true, false] },
    });
    if (existingSave) {
      return res
        .status(400)
        .json({ success: false, message: "Bạn đã lưu voucher này rồi" });
    }

    // 3. QUAN TRỌNG: Kiểm tra và Cập nhật số lượng Global (usedCount < usageLimit)
    // Dùng findOneAndUpdate để đảm bảo tính nguyên tử (Atomic), tránh Race Condition khi nhiều người lưu cùng lúc
    const updatedVoucher = await Voucher.findOneAndUpdate(
      {
        _id: voucherId,
        quantity: { $gt: 0 }, // Phải còn số lượng tổng mới cho lưu
        status: "ACTIVE",
        isActive: true,
      },
      {
        $inc: { quantity: -1, usedCount: 1 }, // Trừ 1 vào kho tổng khi có người lưu
      },
      { new: true } // Nên dùng session nếu ta đã cấu hình transaction
    );

    if (!updatedVoucher) {
      return res.status(400).json({
        success: false,
        message: "Voucher đã hết lượt lưu (Out of stock)",
      });
    }

    // 4. Tạo bản ghi AccountVoucher
    const newAccountVoucher = new AccountVoucher({
      accountId,
      voucherId,
      usedCount: 0, // Mới lưu chưa dùng lần nào
      isUsedUp: false,
    });

    await newAccountVoucher.save();

    res.status(201).json({
      success: true,
      message: "Lưu voucher thành công",
      data: newAccountVoucher,
    });

    await logService.info(
      `User ${req.user.username} đã lưu voucher ${voucher.code}`,
      req.user._id,
      { voucherId: voucher._id }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi lưu voucher`, req.user?._id, {
      error: err.message,
      payload: req.body,
    });
  }
});

/**
 * @route   DELETE /api/account-vouchers/:id
 * @desc    Xóa voucher khỏi kho (Hủy lưu)
 * @access  Private (Owner hoặc Admin)
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("vouchers", "delete"),
  async (req, res) => {
    try {
      const recordId = req.params.id;

      // 1. Tìm bản ghi
      const accountVoucher = await AccountVoucher.findById(recordId);
      if (!accountVoucher) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy voucher trong kho của bạn",
        });
      }

      // 2. Check quyền: Chỉ chủ sở hữu hoặc Admin mới được xóa
      const isOwner =
        accountVoucher.accountId.toString() === req.user._id.toString();
      const isAdmin = req.user.role.name === "ADMIN";

      if (!isOwner && !isAdmin) {
        return res
          .status(403)
          .json({ success: false, message: "Không có quyền thực hiện" });
      }

      // 3. Xóa bản ghi
      await AccountVoucher.findByIdAndDelete(recordId);

      // 4. Trả lại lượt lưu cho Voucher Global (Giảm usedCount của Voucher gốc đi 1)
      // Chỉ giảm nếu Voucher chưa bị xóa vĩnh viễn (tùy logic, ở đây cứ giảm cho đúng số liệu thực)
      await Voucher.findByIdAndUpdate(accountVoucher.voucherId, {
        $inc: { usedCount: -1 },
      });

      res.status(200).json({
        success: true,
        message: "Đã xóa voucher khỏi kho lưu trữ",
      });

      await logService.info(
        `User ${req.user.username} hủy lưu voucher (AccountVoucherID: ${recordId})`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi hủy lưu voucher`, req.user?._id, {
        error: err.stack,
      });
    }
  }
);

/**
 * @route   GET /api/account-vouchers/:id
 * @desc    Xem chi tiết 1 voucher đã lưu (thường ít dùng, chủ yếu dùng list)
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const item = await AccountVoucher.findById(req.params.id)
      .populate("voucher")
      .populate("accountId", "username email"); // Populate nhẹ

    if (!item)
      return res.status(404).json({ success: false, message: "Not found" });

    // Check quyền owner
    const isOwner = item.accountId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role.name === "ADMIN";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
