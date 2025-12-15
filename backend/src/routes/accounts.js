import express from "express";
import Account from "../models/Account.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/accounts
 * @desc    Lấy danh sách tất cả tài khoản
 */
router.get(
  "/",
  verifyToken,
  checkPermission("accounts", "read"),
  async (req, res) => {
    try {
      const {
        search,
        roleName,
        username,
        email,
        firstName,
        lastName,
        phone,
        address,
        gender,
        isVerified,
        dateOfBirthFrom,
        dateOfBirthTo,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const lookupStages = [
        {
          $lookup: {
            from: "roles",
            localField: "role",
            foreignField: "_id",
            as: "role",
          },
        },
        { $unwind: { path: "$role", preserveNullAndEmptyArrays: true } },
      ];

      const matchStage = {};

      if (search) {
        matchStage.$or = [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } }, // Note: Address thường không regex search tốt nếu data lớn, nhưng tạm ok
        ];
      }

      const filters = [];
      if (username)
        filters.push({ username: { $regex: username, $options: "i" } });
      if (email) filters.push({ email: { $regex: email, $options: "i" } });
      if (firstName)
        filters.push({ firstName: { $regex: firstName, $options: "i" } });
      if (lastName)
        filters.push({ lastName: { $regex: lastName, $options: "i" } });
      if (phone) filters.push({ phone: { $regex: phone, $options: "i" } });
      if (address)
        filters.push({ address: { $regex: address, $options: "i" } });
      if (gender) filters.push({ gender });
      if (isVerified !== undefined)
        filters.push({ isVerified: isVerified === "true" });
      if (dateOfBirthFrom || dateOfBirthTo) {
        const dobFilter = {};
        if (dateOfBirthFrom) dobFilter.$gte = new Date(dateOfBirthFrom);
        if (dateOfBirthTo) dobFilter.$lte = new Date(dateOfBirthTo);
        filters.push({ dateOfBirth: dobFilter });
      }
      if (roleName)
        filters.push({ "role.name": { $regex: roleName, $options: "i" } });

      // Logic status mặc định
      if (req.query.status) {
        filters.push({ status: req.query.status });
      } else {
        matchStage.status = { $ne: "DELETED" };
      }

      if (filters.length > 0) {
        if (matchStage.$or) {
          matchStage.$and = [{ $or: matchStage.$or }, ...filters];
          delete matchStage.$or;
        } else {
          matchStage.$and = filters;
        }
      }

      // --- Aggregate query  ---
      const result = await Account.aggregate([
        ...lookupStages,
        { $match: matchStage },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [
              { $skip: page * pageSize },
              { $limit: pageSize },

              {
                $lookup: {
                  from: "accountvouchers",
                  localField: "_id",
                  foreignField: "accountId",
                  as: "vouchers_temp", // Lưu tạm vào field này
                },
              },
              {
                $addFields: {
                  // Đếm số phần tử trong mảng vouchers_temp
                  voucherCount: { $size: "$vouchers_temp" },
                },
              },

              {
                $project: {
                  password: 0, // Ẩn mật khẩu
                  vouchers_temp: 0, // Xóa mảng voucher tạm đi cho nhẹ response
                  "role.permissions": 0, // ẩn permission cho gọn
                },
              },
            ],
          },
        },
      ]);

      const total = result[0].metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
        // Vì ta đã project password: 0 ở trong pipeline rồi,
        // nên result trả về đã sạch, không cần map xóa tay nữa
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem danh sách account`, null, {
        error: err.stack,
      });
    }
  }
);

router.get("/list-filter", async (req, res) => {
  const users = await Account.find()
    .select("_id firstName lastName username")
    .lean();
  res.json({ success: true, data: users });
});

/**
 * @route   GET /api/accounts/trash/deleted
 * @desc    Lấy danh sách tài khoản đã bị xóa mềm (status = DELETED)
 * @access  Admin only
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("accounts", "read"),
  async (req, res) => {
    try {
      const {
        search,
        username,
        email,
        phone,
        firstName,
        lastName,
        address,
        gender,
        roleName,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // 1. Lookup Role
      const lookupStages = [
        {
          $lookup: {
            from: "roles",
            localField: "role",
            foreignField: "_id",
            as: "role",
          },
        },
        { $unwind: { path: "$role", preserveNullAndEmptyArrays: true } },
      ];

      // 2. Match Stage: BẮT BUỘC PHẢI LÀ STATUS 'DELETED'
      const matchStage = { status: "DELETED" };

      // 3. Xử lý Search & Filter (Copy logic từ API get chính, nhưng bỏ phần filter status)
      if (search) {
        matchStage.$or = [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ];
      }

      const filters = [];
      if (username)
        filters.push({ username: { $regex: username, $options: "i" } });
      if (email) filters.push({ email: { $regex: email, $options: "i" } });
      if (firstName)
        filters.push({ firstName: { $regex: firstName, $options: "i" } });
      if (lastName)
        filters.push({ lastName: { $regex: lastName, $options: "i" } });
      if (phone) filters.push({ phone: { $regex: phone, $options: "i" } });
      if (address)
        filters.push({ address: { $regex: address, $options: "i" } });
      if (gender) filters.push({ gender });
      if (roleName)
        filters.push({ "role.name": { $regex: roleName, $options: "i" } });

      // Merge filters vào matchStage
      if (filters.length > 0) {
        if (matchStage.$or) {
          matchStage.$and = [{ $or: matchStage.$or }, ...filters];
          delete matchStage.$or;
        } else {
          matchStage.$and = filters;
        }
      }

      // 4. Query
      const result = await Account.aggregate([
        ...lookupStages,
        { $match: matchStage },
        { $sort: { updatedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ]);

      const total = result[0].metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data.map((a) => {
          const { password, ...rest } = a;
          return rest;
        }),
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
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

    res.status(200).json({ success: true, data: account });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} xem account`,
      req.user?._id,
      {
        error: err.stack,
      }
    );
  }
});
/**
 * @route   POST /api/accounts
 * @desc    Tạo tài khoản mới (và tạo cart gắn với user)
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

      // tạo account mới
      const newAccount = new Account(req.body);
      await newAccount.save();

      // --- TẠO CART NGAY SAU KHI TẠO ACCOUNT ---
      const existingCart = await Cart.findOne({ accountId: newAccount._id });
      if (!existingCart) {
        const newCart = new Cart({ accountId: newAccount._id });
        await newCart.save();
      }

      res.status(201).json({
        success: true,
        message: "Tạo tài khoản thành công",
        data: newAccount,
      });

      await logService.info(
        `User ${req.user.username} tạo account ${newAccount.username} (và cart)`,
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
          error: err.stack,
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
        error: err.stack,
      }
    );
  }
});

/**
 * @route   PATCH /api/accounts/restore/:id
 * @desc    Khôi phục tài khoản (Chuyển status từ DELETED -> ACTIVE)
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("accounts", "update"), // Dùng quyền update để khôi phục
  async (req, res) => {
    try {
      const accountId = req.params.id;

      // Tìm tài khoản đang bị xóa
      const account = await Account.findOne({
        _id: accountId,
        status: "DELETED",
      });

      if (!account) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy tài khoản trong thùng rác",
        });
      }

      // Cập nhật trạng thái về ACTIVE
      account.status = "ACTIVE";
      await account.save();

      // [Tùy chọn] Tái tạo giỏ hàng rỗng nếu cần thiết
      // Vì lúc xóa bạn đã xóa Cart, nên khi restore user sẽ không có cart.
      // Logic này tùy bạn: có thể tạo lại luôn hoặc để lần đăng nhập sau tự tạo.
      const existingCart = await Cart.findOne({ accountId: account._id });
      if (!existingCart) {
        await new Cart({ accountId: account._id }).save();
      }

      res.json({
        success: true,
        message: "Khôi phục tài khoản thành công",
        data: account,
      });

      await logService.info(
        `User ${req.user.username} khôi phục account ${account.username}`,
        req.user._id,
        { restoredAccountId: account._id }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/accounts/:id
 * @desc    Xóa mềm tài khoản (Chuyển sang DELETED và dọn dẹp dữ liệu rác)
 * @access  Người dùng có quyền delete accounts
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("accounts", "delete"),
  async (req, res) => {
    try {
      const accountId = req.params.id;

      // 1. Tìm tài khoản trước
      const account = await Account.findById(accountId);
      if (!account) {
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy tài khoản" });
      }

      // 2. Thực hiện Xóa Mềm (Cập nhật status)
      const updatedAccount = await Account.findByIdAndUpdate(
        accountId,
        {
          status: "DELETED",
        },
        { new: true }
      );

      // 3. Dọn dẹp dữ liệu liên quan (Clean up)
      // Dùng Promise.all để chạy song song cho nhanh
      await Promise.all([Cart.findOneAndDelete({ accountId: accountId })]);

      // Không xóa Purchase/Order để giữ lịch sử doanh thu.

      res.status(200).json({
        success: true,
        message: "Đã xóa tài khoản thành công (Soft Delete)",
        data: {
          _id: updatedAccount._id,
          status: updatedAccount.status,
        },
      });

      // Log hành động
      await logService.info(
        `User ${req.user.username} đã xóa mềm account ${account.username}`,
        req.user._id,
        {
          deletedAccountId: account._id,
          action: "SOFT_DELETE",
        }
      );
    } catch (err) {
      res.status(500).json({
        success: false,
        message: "Lỗi server",
        error: err.message,
      });

      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa account ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);
export default router;
