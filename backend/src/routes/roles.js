import express from "express";
import Role from "../models/Role.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * Middleware: Chỉ admin mới thao tác Role
 * Resource = "roles", action = "update"
 */
const adminOnly = [verifyToken, checkPermission("roles", "update")];

/**
 * @route GET /api/roles
 * @desc Lấy tất cả role
 * @access ADMIN
 */
router.get("/", ...adminOnly, async (req, res) => {
  try {
    const roles = await Role.find();
    res.status(200).json({ success: true, data: roles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route GET /api/roles/:id
 * @desc Lấy chi tiết 1 role
 * @access ADMIN
 */
router.get("/:id", ...adminOnly, async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role)
      return res
        .status(404)
        .json({ success: false, message: "Role không tồn tại" });
    res.status(200).json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route POST /api/roles
 * @desc Tạo role mới
 * @access ADMIN
 */
router.post("/", ...adminOnly, async (req, res) => {
  try {
    const { name, permissions } = req.body;
    if (!name || !permissions)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu name hoặc permissions" });

    const newRole = new Role({ name, permissions });
    await newRole.save();
    res
      .status(201)
      .json({ success: true, message: "Tạo role thành công", data: newRole });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo role",
      error: err.message,
    });
  }
});

/**
 * @route PUT /api/roles/:id
 * @desc Cập nhật role
 * @access ADMIN
 */
router.put("/:id", ...adminOnly, async (req, res) => {
  try {
    const updatedRole = await Role.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedRole)
      return res
        .status(404)
        .json({ success: false, message: "Role không tồn tại" });

    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedRole,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
  }
});

/**
 * @route DELETE /api/roles/:id
 * @desc Xóa role
 * @access ADMIN
 */
router.delete("/:id", ...adminOnly, async (req, res) => {
  try {
    const deletedRole = await Role.findByIdAndDelete(req.params.id);
    if (!deletedRole)
      return res
        .status(404)
        .json({ success: false, message: "Role không tồn tại" });

    res.status(200).json({ success: true, message: "Xóa role thành công" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
