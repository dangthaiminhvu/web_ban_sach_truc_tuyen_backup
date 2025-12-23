import express from "express";
import mongoose from "mongoose";
import Address from "../models/Address.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js"; // Import thêm

const router = express.Router();

/**
 * @route   GET /api/addresses
 * @desc    Lấy danh sách địa chỉ (Có phân trang & Filter)
 * @access  Protected (User xem của mình, Admin xem được hết nếu cần)
 */
router.get(
  "/",
  verifyToken,
  async (req, res, next) => {
    next();
  },
  async (req, res) => {
    try {
      const { search, isDefault, accountId } = req.query;
      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // 1. Xác định Filter Scope
      const matchStage = {};

      // Check quyền Admin để xem địa chỉ người khác
      const hasAdminAccess = req.user.role.permissions.some(
        (p) =>
          (p.resource === "accounts" || p.resource === "admin_panel") && p.read
      );

      // Nếu là Admin và có gửi accountId -> Lọc theo user đó
      if (hasAdminAccess && accountId) {
        matchStage.accountId = new mongoose.Types.ObjectId(accountId);
      }
      // Nếu không (User thường HOẶC Admin không gửi accountId) -> Lấy của chính mình
      // (Hoặc nếu Admin muốn xem ALL addresses thì bỏ dòng này, nhưng thường ít khi list all address)
      else if (!hasAdminAccess) {
        matchStage.accountId = new mongoose.Types.ObjectId(req.user._id);
      }

      // 2. Các Filter khác
      if (isDefault !== undefined) {
        matchStage.isDefault = isDefault === "true";
      }

      if (search) {
        matchStage.$or = [
          { recipientName: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ];
      }

      // 3. Query Aggregate
      const pipeline = [
        { $match: matchStage },
        { $sort: { isDefault: -1, createdAt: -1 } }, // Mặc định lên đầu, mới nhất lên đầu
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Address.aggregate(pipeline);
      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi lấy danh sách địa chỉ`, req.user?._id, {
        error: err.stack,
      });
    }
  }
);

/**
 * @route   GET /api/addresses/:id
 * @desc    Lấy chi tiết một địa chỉ
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    const hasAdminAccess = req.user.role.permissions.some(
      (p) =>
        (p.resource === "accounts" || p.resource === "admin_panel") && p.read
    );

    // Kiểm tra quyền sở hữu (trừ khi là Admin)
    if (
      !hasAdminAccess &&
      address.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({ success: true, data: address });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   POST /api/addresses
 * @desc    Tạo địa chỉ mới
 */
router.post("/", verifyToken, async (req, res) => {
  try {
    // Admin có thể tạo hộ user khác (nếu gửi accountId)
    const hasAdminAccess = req.user.role.permissions.some(
      (p) =>
        (p.resource === "accounts" || p.resource === "admin_panel") && p.create
    );

    const targetAccountId =
      hasAdminAccess && req.body.accountId ? req.body.accountId : req.user._id;

    const { recipientName, address, phone, isDefault } = req.body;

    if (!recipientName || !address || !phone) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng điền đầy đủ: Tên, Địa chỉ, SĐT",
      });
    }

    // Logic "isDefault" đã được xử lý trong Model Middleware (pre save),
    // nhưng để chắc chắn và tường minh, ta có thể chạy updateMany ở đây cũng được.
    if (isDefault) {
      await Address.updateMany(
        { accountId: targetAccountId },
        { $set: { isDefault: false } }
      );
    }

    const newAddress = new Address({
      accountId: targetAccountId,
      recipientName,
      address,
      phone,
      isDefault: isDefault || false,
    });

    await newAddress.save();

    res.status(201).json({
      success: true,
      message: "Thêm địa chỉ thành công",
      data: newAddress,
    });

    await logService.info(
      `User ${req.user.username} thêm địa chỉ mới cho acc ${targetAccountId}`,
      req.user._id,
      { addressId: newAddress._id }
    );
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
    await logService.error(`Lỗi thêm địa chỉ`, req.user?._id, {
      error: err.stack,
    });
  }
});

/**
 * @route   PUT /api/addresses/:id
 * @desc    Cập nhật địa chỉ
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);
    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    const hasAdminAccess = req.user.role.permissions.some(
      (p) =>
        (p.resource === "accounts" || p.resource === "admin_panel") && p.update
    );

    if (
      !hasAdminAccess &&
      address.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Xử lý logic Default
    if (req.body.isDefault === true) {
      await Address.updateMany(
        { accountId: address.accountId, _id: { $ne: req.params.id } },
        { $set: { isDefault: false } }
      );
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedAddress,
    });

    await logService.info(
      `User ${req.user.username} cập nhật địa chỉ ${req.params.id}`,
      req.user._id,
      { changes: req.body }
    );
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
    await logService.error(`Lỗi cập nhật địa chỉ`, req.user?._id, {
      error: err.stack,
    });
  }
});

/**
 * @route   DELETE /api/addresses/:id
 * @desc    Xóa địa chỉ
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);
    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    const hasAdminAccess = req.user.role.permissions.some(
      (p) =>
        (p.resource === "accounts" || p.resource === "admin_panel") && p.delete
    );

    if (
      !hasAdminAccess &&
      address.accountId.toString() !== req.user._id.toString()
    ) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    await Address.findByIdAndDelete(req.params.id);

    res.status(200).json({ success: true, message: "Xóa địa chỉ thành công" });

    await logService.info(
      `User ${req.user.username} xóa địa chỉ ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi xóa địa chỉ`, req.user?._id, {
      error: err.stack,
    });
  }
});

export default router;
