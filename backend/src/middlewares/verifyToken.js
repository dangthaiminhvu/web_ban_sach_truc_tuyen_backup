import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import Account from "../models/Account.js";

dotenv.config();
const SECRET = process.env.JWT_SECRET || "mysecretkey";

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader?.split(" ")[1]; // "Bearer <token>"

  if (!token) return res.status(401).json({ error: "Không có token" });

  try {
    const decoded = jwt.verify(token, SECRET);

    // Populate role để có permissions
    const account = await Account.findById(decoded.userId)
      .select("-password")
      .populate("role"); // role bây giờ là object Role với permissions

    if (!account)
      return res.status(401).json({ error: "Người dùng không tồn tại" });

    if (account.status !== "ACTIVE") {
      return res.status(403).json({ error: "Tài khoản đã bị khóa hoặc xóa" });
    }
    req.user = account;
    next();
  } catch (err) {
    console.error("verifyToken error:", err);
    return res
      .status(403)
      .json({ error: "Token không hợp lệ hoặc đã hết hạn" });
  }
};

export default verifyToken;
