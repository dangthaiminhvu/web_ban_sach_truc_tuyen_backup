import express from "express";
import Account from "../models/Account.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/accounts
 * @desc    Lấy danh sách tất cả tài khoản (Hỗ trợ tìm kiếm & lọc theo địa chỉ/SĐT mới)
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

      // 1. Khởi tạo matchStage và filters mảng
      const matchStage = {};
      const filters = [];

      // 2. Logic tìm kiếm tổng quát (Search bar)
      // Tìm trong bảng Account và trong mảng addresses (sau khi lookup)
      if (search) {
        matchStage.$or = [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { "addresses.phone": { $regex: search, $options: "i" } },
          { "addresses.address": { $regex: search, $options: "i" } },
          { "addresses.recipientName": { $regex: search, $options: "i" } },
        ];
      }

      // 3. Logic lọc chi tiết (Filter Drawer)
      if (username)
        filters.push({ username: { $regex: username, $options: "i" } });
      if (email) filters.push({ email: { $regex: email, $options: "i" } });
      if (firstName)
        filters.push({ firstName: { $regex: firstName, $options: "i" } });
      if (lastName)
        filters.push({ lastName: { $regex: lastName, $options: "i" } });

      // Lọc theo thông tin trong bảng địa chỉ
      if (phone) {
        filters.push({
          $or: [
            { phone: { $regex: phone, $options: "i" } }, // Khớp SĐT chính
            { "addresses.phone": { $regex: phone, $options: "i" } }, // Hoặc khớp bất kỳ SĐT nhận hàng nào
          ],
        });
      }
      if (address)
        filters.push({
          "addresses.address": { $regex: address, $options: "i" },
        });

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

      // Gộp filters vào matchStage
      if (filters.length > 0) {
        if (matchStage.$or) {
          matchStage.$and = [{ $or: matchStage.$or }, ...filters];
          delete matchStage.$or;
        } else {
          Object.assign(matchStage, { $and: filters });
        }
      }

      // 4. Thực thi Aggregate Pipeline
      const result = await Account.aggregate([
        // Lookup Role trước
        {
          $lookup: {
            from: "roles",
            localField: "role",
            foreignField: "_id",
            as: "role",
          },
        },
        { $unwind: { path: "$role", preserveNullAndEmptyArrays: true } },

        // Lookup Address lên đầu để matchStage có thể lọc được SĐT/Địa chỉ
        {
          $lookup: {
            from: "addresses",
            localField: "_id",
            foreignField: "accountId",
            as: "addresses",
          },
        },

        // Áp dụng bộ lọc
        { $match: matchStage },
        { $sort: { createdAt: -1 } },

        // Phân trang và bổ sung thông tin voucher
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
                  as: "vouchers_temp",
                },
              },
              {
                $addFields: {
                  voucherCount: { $size: "$vouchers_temp" },
                },
              },
              {
                $project: {
                  password: 0,
                  vouchers_temp: 0,
                  "role.permissions": 0,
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
 * @desc    Lấy danh sách tài khoản đã xóa (Hỗ trợ tìm kiếm & lọc địa chỉ/SĐT)
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("accounts", "delete"),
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

      // 1. Khởi tạo matchStage (Bắt buộc DELETED) và mảng filters
      const matchStage = { status: "DELETED" };
      const filters = [];

      // 2. Logic tìm kiếm tổng quát (Search bar) - Quét cả bảng Account và mảng Addresses
      if (search) {
        matchStage.$or = [
          { username: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { firstName: { $regex: search, $options: "i" } },
          { lastName: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } }, // SĐT chính
          { "addresses.phone": { $regex: search, $options: "i" } }, // SĐT nhận hàng
          { "addresses.address": { $regex: search, $options: "i" } },
          { "addresses.recipientName": { $regex: search, $options: "i" } },
        ];
      }

      // 3. Logic lọc chi tiết
      if (username)
        filters.push({ username: { $regex: username, $options: "i" } });
      if (email) filters.push({ email: { $regex: email, $options: "i" } });
      if (firstName)
        filters.push({ firstName: { $regex: firstName, $options: "i" } });
      if (lastName)
        filters.push({ lastName: { $regex: lastName, $options: "i" } });

      // Lọc kép cho SĐT (Chính hoặc Phụ)
      if (phone) {
        filters.push({
          $or: [
            { phone: { $regex: phone, $options: "i" } },
            { "addresses.phone": { $regex: phone, $options: "i" } },
          ],
        });
      }

      // Lọc địa chỉ
      if (address)
        filters.push({
          "addresses.address": { $regex: address, $options: "i" },
        });

      if (gender) filters.push({ gender });
      if (roleName)
        filters.push({ "role.name": { $regex: roleName, $options: "i" } });

      // Gộp filters vào matchStage
      if (filters.length > 0) {
        if (matchStage.$or) {
          matchStage.$and = [{ $or: matchStage.$or }, ...filters];
          delete matchStage.$or;
        } else {
          matchStage.$and = filters;
        }
      }

      // 4. Aggregate Query
      const result = await Account.aggregate([
        // Lookup Role
        {
          $lookup: {
            from: "roles",
            localField: "role",
            foreignField: "_id",
            as: "role",
          },
        },
        { $unwind: { path: "$role", preserveNullAndEmptyArrays: true } },

        // Lookup Addresses (Phải đưa lên trước $match để lọc được SĐT/Địa chỉ)
        {
          $lookup: {
            from: "addresses",
            localField: "_id",
            foreignField: "accountId",
            as: "addresses",
          },
        },

        { $match: matchStage },
        { $sort: { updatedAt: -1 } }, // Xóa gần nhất hiện lên đầu
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [
              { $skip: page * pageSize },
              { $limit: pageSize },
              {
                $project: {
                  password: 0, // Ẩn mật khẩu ngay trong query để nhẹ dữ liệu
                  "role.permissions": 0,
                },
              },
            ],
          },
        },
      ]);

      const total = result[0].metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data, // Data đã sạch nhờ $project ở trên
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
      const { username, password, email } = req.body;
      let roleId = req.body.role;

      if (!username || !password || !email) {
        return res
          .status(400)
          .json({ success: false, message: "Thiếu thông tin bắt buộc" });
      }

      // 1. Kiểm tra username hoặc email đã tồn tại chưa (Nên thêm bước này)
      const existingUser = await Account.findOne({
        $or: [{ username }, { email }],
      });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Username hoặc Email đã được sử dụng",
        });
      }

      // 2. Xử lý role mặc định
      if (!roleId) {
        const userRole = await mongoose.model("Role").findOne({ name: "USER" });
        if (userRole) {
          roleId = userRole._id;
        } else {
          return res.status(500).json({
            success: false,
            message: "Hệ thống chưa cấu hình Role mặc định (USER)",
          });
        }
      }

      // 3. Tạo account mới
      // Nhờ có pre-save hook trong Model, password truyền vào đây (plain text)
      // sẽ tự động được băm trước khi lưu vào DB.
      const newAccount = new Account({ ...req.body, role: roleId });
      await newAccount.save();

      // 4. Tạo giỏ hàng
      const existingCart = await Cart.findOne({ accountId: newAccount._id });
      if (!existingCart) {
        await new Cart({ accountId: newAccount._id }).save();
      }

      // 5. Chuẩn bị dữ liệu trả về (Loại bỏ password)
      const accountResponse = newAccount.toObject();
      delete accountResponse.password;

      res.status(201).json({
        success: true,
        message: "Tạo tài khoản thành công",
        data: accountResponse,
      });

      // Log hành động
      await logService.info(
        `User ${req.user.username} tạo account ${newAccount.username}`,
        req.user._id,
        { accountId: newAccount._id }
      );
    } catch (err) {
      console.error("Lỗi POST Account:", err);
      res.status(400).json({
        success: false,
        message: "Không thể tạo tài khoản",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user.username} tạo account`,
        req.user?._id,
        { error: err.stack }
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
    // 1. Tìm tài khoản bằng ID trước
    const account = await Account.findById(req.params.id);
    if (!account)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy tài khoản" });

    // 2. Kiểm tra quyền update (Giữ nguyên logic của bạn)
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

    // 3. Tách password ra khỏi req.body để xử lý riêng
    const { password, ...otherData } = req.body;

    // 4. Cập nhật các trường thông thường
    Object.assign(account, otherData);

    // 5. Nếu có password mới được gửi lên, gán vào để Model tự băm
    if (password && password.trim() !== "") {
      console.log("Phát hiện mật khẩu mới, chuẩn bị băm...");
      account.password = password;
      // Ép buộc Mongoose nhận biết trường password đã thay đổi để kích hoạt pre-save hook
      account.markModified("password");
    }

    // 6. Dùng .save() thay vì findByIdAndUpdate để kích hoạt Hook mã hóa trong Model
    await account.save();

    // 7. Tạo log hành động (Dùng account vì lúc này đã lưu xong)
    await logService.info(
      `User ${req.user.username} cập nhật account ${account.username}`,
      req.user._id,
      {
        accountId: account._id,
        changes: req.body,
      }
    );

    // 8. Trả về dữ liệu sạch (ẩn password)
    const responseData = account.toObject();
    delete responseData.password;

    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: responseData,
    });
  } catch (err) {
    console.error("Lỗi khi cập nhật tài khoản:", err);
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật account ${req.params.id}`,
      req.user?._id,
      { error: err.stack }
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
      // Vì lúc xóa ta đã xóa Cart, nên khi restore user sẽ không có cart.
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
