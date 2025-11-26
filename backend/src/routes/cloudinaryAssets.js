import express from "express";
import cloudinary from "../configs/cloudinary.js";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import path from "path";
import verifyToken from "../middlewares/verifyToken.js";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";
import logService from "../services/logService.js";

dotenv.config();
const router = express.Router();

// Extension được phép
const allowedExtensions = ["pdf", "jpg", "jpeg", "png"];

// Hàm kiểm tra phần mở rộng file
function isValidFile(file) {
  const ext = path.extname(file.originalname).toLowerCase().replace(".", "");
  return allowedExtensions.includes(ext);
}

// Cấu hình lưu Cloudinary
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    // Tạo UUID không có dấu '-'
    const uniqueId = uuidv4().replace(/-/g, "");
    const cleanName = file.originalname
      .split(".")[0]
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_-]/g, "");

    return {
      folder: "DoAnTKWebNC",
      resource_type: file.mimetype.startsWith("image/") ? "image" : "raw",
      type: "upload",
      public_id: `${cleanName}${uniqueId}`,
    };
  },
});

const uploadCloud = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (isValidFile(file)) cb(null, true);
    else cb(new Error("File không hợp lệ!"), false);
  },
});

// Route POST upload file
router.post("/", verifyToken, uploadCloud.single("file"), async (req, res) => {
  console.log("1. Route /api/cloudinary bắt đầu...");

  try {
    console.log("2. File nhận:", req.file);

    if (!req.file) {
      console.log("❌ 3. Không có file nhận được!");
      return res.status(400).json({
        error: "Không có file nào được gửi. Vui lòng gửi với key 'file'.",
      });
    }

    console.log("4. Upload thành công:", req.file.path);
    await logService.info(
      `User ${req.user.username} upload file thành công`,
      req.user._id,
      { filePath: req.file.path, originalName: req.file.originalname }
    );
    return res.status(200).json({ file: req.file.path });
  } catch (err) {
    console.error("🔥 5. Lỗi upload:", err);
    await logService.error(
      `Lỗi khi User ${req.user?.username} upload file`,
      req.user?._id,
      { error: err.message }
    );
    return res.status(500).json({ error: "Tải file lỗi", detail: err.message });
  }
});

export default router;
