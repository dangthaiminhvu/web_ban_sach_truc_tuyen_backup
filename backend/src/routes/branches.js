import express from "express";
import Branch from "../models/Branch.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/branches
 * @desc    Lấy danh sách tất cả chi nhánh
 * @access  Phụ thuộc permission "read" của resource "branches"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("branches", "read"),
  async (req, res) => {
    try {
      const branches = await Branch.find().populate(
        "companyId",
        "name taxCode"
      );
      res
        .status(200)
        .json({ success: true, count: branches.length, data: branches });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/branches/:id
 * @desc    Lấy chi tiết 1 chi nhánh
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("branches", "read"),
  async (req, res) => {
    try {
      const branch = await Branch.findById(req.params.id).populate(
        "companyId",
        "name taxCode"
      );
      if (!branch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res.status(200).json({ success: true, data: branch });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   POST /api/branches
 * @desc    Tạo mới chi nhánh
 */
router.post(
  "/",
  verifyToken,
  checkPermission("branches", "create"),
  async (req, res) => {
    try {
      const newBranch = new Branch(req.body);
      await newBranch.save();
      res
        .status(201)
        .json({
          success: true,
          message: "Tạo chi nhánh thành công",
          data: newBranch,
        });
    } catch (err) {
      res
        .status(400)
        .json({
          success: false,
          message: "Không thể tạo chi nhánh",
          error: err.message,
        });
    }
  }
);

/**
 * @route   PUT /api/branches/:id
 * @desc    Cập nhật chi nhánh
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("branches", "update"),
  async (req, res) => {
    try {
      const updatedBranch = await Branch.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );
      if (!updatedBranch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res
        .status(200)
        .json({
          success: true,
          message: "Cập nhật chi nhánh thành công",
          data: updatedBranch,
        });
    } catch (err) {
      res
        .status(400)
        .json({
          success: false,
          message: "Cập nhật thất bại",
          error: err.message,
        });
    }
  }
);

/**
 * @route   DELETE /api/branches/:id
 * @desc    Xóa chi nhánh
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("branches", "delete"),
  async (req, res) => {
    try {
      const deletedBranch = await Branch.findByIdAndDelete(req.params.id);
      if (!deletedBranch)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy chi nhánh" });
      res
        .status(200)
        .json({ success: true, message: "Xóa chi nhánh thành công" });
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
    }
  }
);

export default router;
