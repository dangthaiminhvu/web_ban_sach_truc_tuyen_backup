import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../models/Account.js";
import logService from "../services/logService.js";
import Role from "../models/Role.js"; // Thêm import model Role (giả sử file là ../models/Role.js)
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

    // Xử lý role: Tìm ObjectId dựa trên name (mặc định "USER")
    const roleName = inputRole || "USER";
    const roleDoc = await Role.findOne({ name: roleName });
    if (!roleDoc) {
      return res
        .status(400)
        .json({ error: `Role "${roleName}" không tồn tại` });
    }
    const roleId = roleDoc._id;

    // Tạo tài khoản mới
    const newAccount = new Account({
      username,
      password: hashedPassword,
      email,
      firstName,
      lastName,
      role: roleId, // Gán ObjectId
    });

    await newAccount.save();

    // Populate role khi trả về
    const accountWithRole = await Account.findById(newAccount._id)
      .populate({
        path: "role",
        select: "name permissions",
      })
      .lean();

    res
      .status(201)
      .json({ message: "Tạo tài khoản thành công", user: accountWithRole });

    await logService.info(
      `User ${newAccount.username} đã đăng ký`,
      newAccount._id,
      { role: roleName }
    );
  } catch (err) {
    console.error("❌ Lỗi đăng ký:", err);
    res.status(500).json({ error: "Lỗi server khi đăng ký" });
    await logService.error(`Lỗi khi đăng ký tài khoản ${username}`, null, {
      error: err.message,
    });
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

    if (account.status !== "ACTIVE")
      return res.status(403).json({ error: "Tài khoản đã bị khóa" });

    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) return res.status(401).json({ error: "Sai mật khẩu" });

    // Tạo token
    const token = jwt.sign({ userId: account._id }, SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: account.toObject(), // trả về luôn role + permissions
    });
    await logService.info(`User ${account.username} đã đăng nhập`, account._id);
  } catch (err) {
    console.error("❌ Lỗi đăng nhập:", err);
    res.status(500).json({ error: "Lỗi server khi đăng nhập" });
    await logService.error(
      `Lỗi đăng nhập cho username ${req.body.username}`,
      null,
      { error: err.message }
    );
  }
});

// [GET] /api/auth/me
router.get("/me", verifyToken, (req, res) => {
  try {
    // req.user đã đầy đủ, populate role ở middleware
    res.json(req.user);
  } catch (err) {
    console.error("❌ Lỗi khi lấy thông tin người dùng:", err);
    res.status(500).json({ error: "Lỗi server khi lấy thông tin người dùng" });
  }
});

export default router;
