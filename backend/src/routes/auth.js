import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../models/Account.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = express.Router();
const SECRET = process.env.JWT_SECRET || "mysecretkey";

// ✅ [POST] /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { username, password, email, firstName, lastName, role } = req.body;

    // Kiểm tra trùng username hoặc email
    const existingUser = await Account.findOne({
      $or: [{ username }, { email }],
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ error: "Tên đăng nhập hoặc email đã tồn tại" });
    }

    // Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // Tạo tài khoản mới
    const newAccount = new Account({
      username,
      password: hashedPassword,
      email,
      firstName,
      lastName,
      role: role || "USER",
    });

    await newAccount.save();
    res.status(201).json({ message: "Tạo tài khoản thành công" });
  } catch (err) {
    console.error("❌ Lỗi đăng ký:", err);
    res.status(500).json({ error: "Lỗi server khi đăng ký" });
  }
});

// ✅ [POST] /api/auth/login
router.post("/login", async (req, res) => {
  try {
    console.log("📦 Body nhận được:", req.body);
    const { username, password } = req.body;

    const account = await Account.findOne({ username });
    if (!account)
      return res.status(404).json({ error: "Tài khoản không tồn tại" });

    if (account.status !== "ACTIVE")
      return res.status(403).json({ error: "Tài khoản đã bị khóa" });

    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) return res.status(401).json({ error: "Sai mật khẩu" });

    console.log("🔐 SECRET khi tạo token:", SECRET);

    // Tạo token
    const token = jwt.sign({ userId: account._id }, SECRET, {
      expiresIn: "7d",
    });

    console.log("🧩 SECRET khi verify:", SECRET);

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: {
        id: account._id,
        username: account.username,
        role: account.role,
        email: account.email,
        firstName: account.firstName,
        lastName: account.lastName,
        avatarUrl: account.avatarUrl,
      },
    });
  } catch (err) {
    console.error("❌ Lỗi đăng nhập:", err);
    res.status(500).json({ error: "Lỗi server khi đăng nhập" });
  }
});

// ✅ [GET] /api/auth/me
router.get("/me", verifyToken, async (req, res) => {
  try {
    res.json(req.user);
  } catch (err) {
    console.error("❌ Lỗi lấy thông tin người dùng:", err);
    res.status(500).json({ error: "Lỗi server khi lấy thông tin người dùng" });
  }
});

export default router;
