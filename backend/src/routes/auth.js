import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../models/Account.js";
import Role from "../models/Role.js";
import Cart from "../models/Cart.js"; // <--- QUAN TRỌNG: Import Cart để fix lỗi
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = express.Router();
// Đảm bảo SECRET giống hệt bên verifyToken.js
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

    // 2. Mã hóa mật khẩu
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Xử lý role (Mặc định USER)
    const roleName = inputRole || "USER";
    const roleDoc = await Role.findOne({ name: roleName });
    if (!roleDoc) {
      return res
        .status(400)
        .json({ error: `Role "${roleName}" không tồn tại` });
    }

    // 4. Tạo account
    const newAccount = new Account({
      username,
      password: hashedPassword,
      email,
      firstName,
      lastName,
      role: roleDoc._id,
      status: "ACTIVE", // Mặc định ACTIVE
    });

    await newAccount.save();

    // 5. --- TẠO GIỎ HÀNG NGAY LẬP TỨC ---
    // Đây là bước quan trọng bạn cần thêm
    await Cart.create({ accountId: newAccount._id });

    // 6. Trả về kết quả (Populate role để hiển thị)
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
    console.error("❌ Lỗi đăng ký:", err);
    res.status(500).json({ error: "Lỗi server khi đăng ký" });
    await logService.error(`Lỗi đăng ký`, null, { error: err.message });
  }
});

// [POST] /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // Tìm user + role
    const account = await Account.findOne({ username }).populate({
      path: "role",
      select: "name permissions",
    });

    if (!account)
      return res.status(404).json({ error: "Tài khoản không tồn tại" });

    // --- LOGIC XÓA MỀM (SOFT DELETE) ---
    // Kiểm tra status
    if (account.status !== "ACTIVE") {
      return res.status(403).json({
        error:
          account.status === "DELETED"
            ? "Tài khoản đã bị xóa"
            : "Tài khoản đang bị khóa",
      });
    }

    // Kiểm tra pass
    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) return res.status(401).json({ error: "Sai mật khẩu" });

    // --- TẠO TOKEN KHỚP VỚI MIDDLEWARE ---
    // Middleware verifyToken dùng decoded.userId -> Payload phải là { userId: ... }
    const token = jwt.sign({ userId: account._id }, SECRET, {
      expiresIn: "7d",
    });

    // Ẩn mật khẩu khi trả về
    const accountObj = account.toObject();
    delete accountObj.password;

    res.json({
      message: "Đăng nhập thành công",
      token,
      user: accountObj,
    });

    await logService.info(`User ${account.username} đã đăng nhập`, account._id);
  } catch (err) {
    console.error("❌ Lỗi đăng nhập:", err);
    res.status(500).json({ error: "Lỗi server khi đăng nhập" });
  }
});

// [GET] /api/auth/me
router.get("/me", verifyToken, (req, res) => {
  try {
    // Vì middleware verifyToken đã query DB và gán vào req.user rồi nên ở đây chỉ cần trả về req.user.

    // Check thêm status lần nữa cho chắc (phòng trường hợp user vừa bị khóa nhưng token còn hạn)
    if (req.user.status !== "ACTIVE") {
      return res.status(403).json({ error: "Tài khoản không hoạt động" });
    }

    res.json(req.user);
  } catch (err) {
    console.error("❌ Lỗi me:", err);
    res.status(500).json({ error: "Lỗi server" });
  }
});

export default router;
