import express from "express";
import Role from "../models/Role.js";
import logService from "../services/logService.js";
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
    const { search, name, resource } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { "permissions.resource": { $regex: search, $options: "i" } },
      ];
    }
    if (name) matchStage.name = { $regex: name, $options: "i" };
    if (resource)
      matchStage["permissions.resource"] = { $regex: resource, $options: "i" };

    // Kết hợp search + column filters
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // search text
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { "permissions.resource": { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    if (name) {
      filters.push({
        name: { $regex: name, $options: "i" },
      });
    }
    if (resource) {
      filters.push({
        "permissions.resource": { $regex: resource, $options: "i" },
      });
    }

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Role.aggregate([
      { $match: matchStage },
      { $sort: { orderDate: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total =
      result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi xem danh sách roles`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/roles/trash/deleted
 * @desc    Lấy danh sách Role trong thùng rác
 */
router.get("/trash/deleted", ...adminOnly, async (req, res) => {
  try {
    const { search, name, resource } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    const filters = [];
    filters.push({ isDeleted: true });

    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { "permissions.resource": { $regex: search, $options: "i" } },
        ],
      });
    }

    if (name) {
      filters.push({
        name: { $regex: name, $options: "i" },
      });
    }

    if (resource) {
      filters.push({
        "permissions.resource": { $regex: resource, $options: "i" },
      });
    }

    const matchStage = filters.length > 0 ? { $and: filters } : {};

    const result = await Role.aggregate([
      { $match: matchStage },
      { $sort: { deletedAt: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total =
      result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi xem thùng rác role`, req.user?._id, {
      error: err.message,
    });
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
    await logService.error(
      `Lỗi khi User ${req.user.username} xem chi tiết role ${req.params.id}`,
      req.user._id,
      { error: err.stack }
    );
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
    await logService.info(
      `User ${req.user.username} tạo role ${newRole._id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể tạo role",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user.username} tạo role`,
      req.user._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route PUT /api/roles/:id
 * @desc Cập nhật role
 * @access ADMIN
 */
router.put("/:id", ...adminOnly, async (req, res) => {
  try {
    // 1. Tìm role hiện tại trong DB trước
    const roleToUpdate = await Role.findById(req.params.id);

    if (!roleToUpdate) {
      return res
        .status(404)
        .json({ success: false, message: "Role không tồn tại" });
    }

    // === 2. CHỐT CHẶN BẢO VỆ TÊN ROLE HỆ THỐNG ===
    const protectedRoles = ["ADMIN", "USER"];

    // Nếu role hiện tại là role hệ thống VÀ người dùng đang định đổi tên (req.body.name có giá trị)
    if (
      protectedRoles.includes(roleToUpdate.name.toUpperCase()) &&
      req.body.name
    ) {
      // Nếu tên mới khác với tên cũ (không tính hoa thường) thì chặn lại
      if (req.body.name.toUpperCase() !== roleToUpdate.name.toUpperCase()) {
        return res.status(400).json({
          success: false,
          message: `Không được phép đổi tên của Role hệ thống (${roleToUpdate.name})!`,
        });
      }
    }

    // 3. Nếu vượt qua kiểm tra hoặc không phải role hệ thống, tiến hành cập nhật
    const updatedRole = await Role.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedRole,
    });

    await logService.info(
      `User ${req.user.username} cập nhật role ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật thất bại",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user.username} cập nhật role ${req.params.id}`,
      req.user._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route   PATCH /api/roles/restore/:id
 * @desc    Khôi phục Role
 */
router.patch("/restore/:id", ...adminOnly, async (req, res) => {
  try {
    const role = await Role.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!role)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    res.json({ success: true, message: "Đã khôi phục Role", data: role });
    await logService.info(
      `User ${req.user.username} khôi phục Role ${role._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   DELETE /api/roles/:id
 * @desc    Xóa role (Soft Delete)
 * @access  ADMIN
 */
router.delete("/:id", ...adminOnly, async (req, res) => {
  try {
    // 1. Tìm role cần xóa trước
    const roleToDelete = await Role.findById(req.params.id);

    if (!roleToDelete) {
      return res
        .status(404)
        .json({ success: false, message: "Role không tồn tại" });
    }

    // === 2. CHỐT CHẶN BẢO VỆ ROLE HỆ THỐNG  ===
    const protectedRoles = ["ADMIN", "USER"];
    if (protectedRoles.includes(roleToDelete.name.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: `Không thể xóa Role ${roleToDelete.name} của hệ thống!`,
      });
    }

    // 3. Thực hiện xóa mềm
    roleToDelete.isDeleted = true;
    roleToDelete.deletedAt = new Date();
    await roleToDelete.save();

    res.status(200).json({ success: true, message: "Xóa role thành công" });

    await logService.info(
      `User ${req.user.username} xóa role ${roleToDelete.name}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} xóa role ${req.params.id}`,
      req.user._id,
      { error: err.stack }
    );
  }
});

export default router;
