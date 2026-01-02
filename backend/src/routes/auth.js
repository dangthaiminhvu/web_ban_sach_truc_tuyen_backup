import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../models/Account.js";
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

    res.status(201).json({
      message: "Đăng ký thành công",
      user: accountWithRole,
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
      expiresIn: "7d",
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

export default router;
