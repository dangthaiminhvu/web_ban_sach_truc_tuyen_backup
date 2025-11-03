import jwt from "jsonwebtoken";
import Account from "../models/Account.js";

const SECRET = process.env.JWT_SECRET || "mysecretkey";

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: "Không có token" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);

    // Lấy thông tin user từ DB
    const account = await Account.findById(decoded.userId).select("-password");

    if (!account) {
      return res.status(401).json({ error: "Người dùng không tồn tại" });
    }

    req.user = account; // Lưu thông tin người dùng vào request
    next();
  } catch (err) {
    console.error("❌ verifyToken error:", err);
    return res
      .status(403)
      .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

export default verifyToken;
