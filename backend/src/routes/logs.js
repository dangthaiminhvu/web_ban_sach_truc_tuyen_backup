import express from "express";
import Log from "../models/Log.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import logService from "../services/logService.js";

const router = express.Router();

/**
 * @route GET /logs
 * @desc Lấy danh sách logs
 * @access  Phụ thuộc permission "read" của resource "logs"
 */

router.get(
  "/",
  verifyToken,
  checkPermission("logs", "read"),
  async (req, res) => {
    try {
      const { page = 1, limit = 50, level, userId } = req.query;

      const query = {};
      if (level) query.level = level;
      if (userId) query.userId = userId;

      const logs = await Log.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate("userId", "username email");

      await logService.info(
        `User ${req.user.username} xem logs`,
        req.user._id,
        {
          page,
          limit,
          username: req.user.username,
        }
      );

      const total = await Log.countDocuments(query);

      return res.json({
        success: true,
        data: logs,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      await logService.error("Lỗi khi lấy logs", req.user?._id, { error });
      console.error("Error fetching logs:", error);
      return res.status(500).json({
        success: false,
        message: "Lỗi server khi lấy logs",
      });
    }
  }
);

export default router;
