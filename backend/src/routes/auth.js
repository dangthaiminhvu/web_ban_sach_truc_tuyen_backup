import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../models/Account.js";
import VerifyCode from "../models/VerifyCode.js";
import { sendResetCodeEmail, sendNotificationEmail } from "../utils/mailer.js";
import Role from "../models/Role.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = express.Router();
const SECRET = process.env.JWT_SECRET || "mysecretkey";

// [POST] /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const {
      username,
      password,
      email,
      firstName,
      lastName,
      role: inputRole,
    } = req.body;

    // 1. Kiểm tra trùng username/email
    const existingUser = await Account.findOne({
      $or: [{ username }, { email }],
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "Tên đăng nhập hoặc email đã tồn tại" });
    }

    // 2. Xử lý role (Mặc định USER)
    const roleName = inputRole || "USER";
    const roleDoc = await Role.findOne({ name: roleName });
    if (!roleDoc) {
      return res
        .status(400)
        .json({ error: `Role "${roleName}" không tồn tại` });
    }

    // 3. Tạo account
    // KHÔNG cần bcrypt.hash ở đây nữa, Model sẽ tự làm khi .save()
    const newAccount = new Account({
      username,
      password, // Truyền pass thuần vào, Hook pre-save sẽ tự băm
      email,
      firstName,
      lastName,
      role: roleDoc._id,
      status: "ACTIVE",
    });

    await newAccount.save();

    // 4. Tạo giỏ hàng
    await Cart.create({ accountId: newAccount._id });

    // 5. Trả về kết quả (Không trả password)
    const accountWithRole = await Account.findById(newAccount._id)
      .select("-password")
      .populate({
        path: "role",
        select: "name permissions",
      })
      .lean();

    const token = jwt.sign({ userId: newAccount._id }, SECRET, {
      expiresIn: "100d",
    });
    const accountObj = accountWithRole;

    res.status(201).json({
      message: "Đăng ký thành công",
      token, // Trả thêm token ở đây
      user: accountObj,
    });

    await logService.info(
      `User ${newAccount.username} đã đăng ký`,
      newAccount._id,
      { role: roleName }
    );
  } catch (err) {
    console.error("Lỗi đăng ký:", err);
    res.status(500).json({ error: "Lỗi server khi đăng ký" });
    await logService.error(`Lỗi đăng ký`, null, { error: err.stack });
  }
});

// [POST] /api/auth/send-verify-otp - Gửi mã xác minh (Dành cho user đã đăng nhập)
router.post("/send-verify-otp", verifyToken, async (req, res) => {
  try {
    const account = await Account.findById(req.user._id);
    if (account.isVerified)
      return res.status(400).json({ error: "Tài khoản đã được xác minh" });

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await VerifyCode.deleteMany({ email: account.email });
    await VerifyCode.create({ email: account.email, code });

    await sendResetCodeEmail(account.email, code);
    res.json({ message: "Mã xác minh đã được gửi" });
  } catch (err) {
    res.status(500).json({ error: "Lỗi gửi mã" });
  }
});

// [POST] /api/auth/verify-account - Xác nhận mã OTP
router.post("/verify-account", verifyToken, async (req, res) => {
  try {
    const { code } = req.body;
    const account = await Account.findById(req.user._id);

    const verifyRecord = await VerifyCode.findOne({
      email: account.email,
      code,
    });
    if (!verifyRecord)
      return res.status(400).json({ error: "Mã không đúng hoặc hết hạn" });

    account.isVerified = true;
    await account.save();
    await VerifyCode.deleteOne({ _id: verifyRecord._id });

    res.json({ message: "Xác minh tài khoản thành công!", user: account });
  } catch (err) {
    res.status(500).json({ error: "Lỗi xác minh" });
  }
});

// [POST] /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    const account = await Account.findOne({ username }).populate({
      path: "role",
      select: "name permissions",
    });

    if (!account)
      return res.status(404).json({ error: "Tài khoản không tồn tại" });

    if (account.status !== "ACTIVE") {
      return res.status(403).json({
        error:
          account.status === "DELETED"
            ? "Tài khoản đã bị xóa"
            : "Tài khoản đang bị khóa",
      });
    }

    // So sánh pass người dùng nhập với pass đã băm trong DB
    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) return res.status(401).json({ error: "Sai mật khẩu" });

    const token = jwt.sign({ userId: account._id }, SECRET, {
      expiresIn: "100d",
    });

    const accountObj = account.toObject();
    delete accountObj.password;

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: accountObj,
    });

    await logService.info(`User ${account.username} đã đăng nhập`, account._id);
  } catch (err) {
    console.error("Lỗi đăng nhập:", err);
    res.status(500).json({ error: "Lỗi server khi đăng nhập" });
  }
});

// [GET] /api/auth/me
router.get("/me", verifyToken, (req, res) => {
  try {
    if (req.user.status !== "ACTIVE") {
      return res.status(403).json({ error: "Tài khoản không hoạt động" });
    }
    res.json(req.user);
  } catch (err) {
    console.error("Lỗi me:", err);
    res.status(500).json({ error: "Lỗi server" });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const account = await Account.findOne({ email });
    if (!account) return res.status(404).json({ error: "Email không tồn tại" });

    // Tạo mã 6 số ngẫu nhiên
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Lưu vào DB (Xóa mã cũ của email này nếu có để tránh rác)
    await VerifyCode.deleteMany({ email });
    await VerifyCode.create({ email, code });

    // Gửi mail
    await sendResetCodeEmail(email, code);

    res.json({ message: "Mã xác nhận đã được gửi đến email của bạn" });
  } catch (err) {
    console.error("LỖI GỬI MAIL THỰC TẾ:", err);
    res.status(500).json({ error: "Lỗi gửi mail xác nhận" });
  }
});

// [POST] /api/auth/reset-password - Đặt mật khẩu mới bằng mã OTP
router.post("/reset-password", async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    // Kiểm tra mã
    const verifyRecord = await VerifyCode.findOne({ email, code });
    if (!verifyRecord)
      return res
        .status(400)
        .json({ error: "Mã xác nhận không đúng hoặc đã hết hạn" });

    // Cập nhật pass mới
    const account = await Account.findOne({ email });
    account.password = newPassword; // Hook pre-save trong Account.js sẽ tự hash
    await account.save();

    // Xóa mã sau khi dùng xong
    await VerifyCode.deleteOne({ _id: verifyRecord._id });

    res.json({ message: "Đặt lại mật khẩu thành công" });
    await logService.info(
      `User ${account.username} đã đặt lại mật khẩu via Email`,
      account._id
    );
  } catch (err) {
    res.status(500).json({ error: "Lỗi server khi đặt lại mật khẩu" });
  }
});

// [POST] /api/auth/request-change-password - Bước 1: Kiểm tra pass cũ & Gửi OTP
router.post("/request-change-password", verifyToken, async (req, res) => {
  try {
    const { currentPassword } = req.body;
    const account = await Account.findById(req.user._id);

    // 1. Xác nhận mật khẩu hiện tại
    const isMatch = await bcrypt.compare(currentPassword, account.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ error: "Mật khẩu hiện tại không chính xác" });
    }

    // 2. Tạo mã OTP 6 số
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Lưu vào DB (VerifyCode)
    await VerifyCode.deleteMany({ email: account.email });
    await VerifyCode.create({ email: account.email, code });

    // 4. Gửi mail OTP
    await sendResetCodeEmail(account.email, code);

    res.json({ message: "Mã xác nhận đã được gửi đến email của bạn" });
  } catch (err) {
    console.error("Lỗi yêu cầu đổi pass:", err);
    res.status(500).json({ error: "Lỗi server khi gửi mã xác nhận" });
  }
});

// [POST] /api/auth/confirm-change-password - Bước 2: Xác nhận OTP & Đổi mật khẩu
router.post("/confirm-change-password", verifyToken, async (req, res) => {
  try {
    const { code, newPassword } = req.body;
    const account = await Account.findById(req.user._id);

    // 1. Kiểm tra mã OTP trong DB
    const verifyRecord = await VerifyCode.findOne({
      email: account.email,
      code,
    });
    if (!verifyRecord) {
      return res
        .status(400)
        .json({ error: "Mã xác nhận không đúng hoặc đã hết hạn" });
    }

    // 2. Cập nhật mật khẩu mới
    account.password = newPassword;
    await account.save();

    // 3. Xóa mã OTP sau khi dùng
    await VerifyCode.deleteOne({ _id: verifyRecord._id });

    // 4. Gửi mail thông báo THÀNH CÔNG (Chạy ngầm)
    sendNotificationEmail(
      account.email,
      `Mật khẩu tài khoản của bạn đã được thay đổi thành công vào lúc ${new Date().toLocaleString(
        "vi-VN"
      )}. Nếu bạn không phải là người thực hiện hành động này, hãy ngay lập tức liên hệ qua Zalo hoặc Messenger hoặc các số điện thoại liên hệ khác với đội ngũ của chúng tôi.`
    ).catch((err) => console.error("Lỗi gửi mail thông báo:", err));

    res.json({ message: "Đổi mật khẩu thành công" });

    await logService.info(
      `User ${account.username} đã thay đổi mật khẩu (có OTP)`,
      account._id
    );
  } catch (err) {
    console.error("Lỗi xác nhận đổi pass:", err);
    res.status(500).json({ error: "Lỗi server khi cập nhật mật khẩu" });
  }
});

router.post("/find-account", async (req, res) => {
  try {
    const { email } = req.body;
    const account = await Account.findOne({ email }).select(
      "username firstName lastName avatarUrl email"
    );

    if (!account) {
      return res
        .status(404)
        .json({ error: "Không tìm thấy tài khoản với email này" });
    }

    // Masking email: ga***@gmail.com
    const accountObj = account.toObject();
    const [name, domain] = accountObj.email.split("@");
    accountObj.email = `${name.substring(0, 2)}***@${domain}`;

    res.json(accountObj);
  } catch (err) {
    res.status(500).json({ error: "Lỗi hệ thống" });
  }
});

export default router;
