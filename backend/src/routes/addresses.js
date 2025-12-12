import express from "express";
import Address from "../models/Address.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";

const router = express.Router();

/**
 * @route   GET /api/addresses
 * @desc    Lấy danh sách địa chỉ của user hiện tại
 * @access  Protected
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const addresses = await Address.find({ accountId: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} lấy danh sách địa chỉ`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   GET /api/addresses/:id
 * @desc    Lấy chi tiết một địa chỉ
 * @access  Protected (chỉ xem được địa chỉ của mình)
 */
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    // Kiểm tra địa chỉ thuộc về user hiện tại
    if (address.accountId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user.username} xem địa chỉ ${req.params.id}`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   POST /api/addresses
 * @desc    Tạo địa chỉ mới
 * @access  Protected
 */
router.post("/", verifyToken, async (req, res) => {
  try {
    const { recipientName, address, phone, isDefault } = req.body;

    // Validation
    if (!recipientName || !address || !phone) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin (Tên người nhận, Địa chỉ, Số điện thoại)",
      });
    }

    // Nếu đặt làm mặc định, bỏ mặc định của các địa chỉ khác
    if (isDefault) {
      await Address.updateMany(
        { accountId: req.user._id },
        { $set: { isDefault: false } }
      );
    }

    const newAddress = new Address({
      accountId: req.user._id,
      recipientName,
      address,
      phone,
      isDefault: isDefault || false,
    });

    await newAddress.save();

    await logService.info(
      `User ${req.user.username} thêm địa chỉ mới`,
      req.user._id,
      {
        addressId: newAddress._id,
      }
    );

    res.status(201).json({
      success: true,
      message: "Thêm địa chỉ thành công",
      data: newAddress,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Không thể thêm địa chỉ",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user.username} thêm địa chỉ`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   PUT /api/addresses/:id
 * @desc    Cập nhật địa chỉ
 * @access  Protected (chỉ cập nhật được địa chỉ của mình)
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    // Kiểm tra địa chỉ thuộc về user hiện tại
    if (address.accountId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    // Nếu đặt làm mặc định, bỏ mặc định của các địa chỉ khác
    if (req.body.isDefault === true) {
      await Address.updateMany(
        { accountId: req.user._id, _id: { $ne: req.params.id } },
        { $set: { isDefault: false } }
      );
    }

    const updatedAddress = await Address.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    await logService.info(
      `User ${req.user.username} cập nhật địa chỉ ${req.params.id}`,
      req.user._id,
      {
        addressId: updatedAddress._id,
        changes: req.body,
      }
    );

    res.status(200).json({
      success: true,
      message: "Cập nhật địa chỉ thành công",
      data: updatedAddress,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: "Cập nhật địa chỉ thất bại",
      error: err.message,
    });
    await logService.error(
      `Lỗi khi User ${req.user.username} cập nhật địa chỉ ${req.params.id}`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

/**
 * @route   DELETE /api/addresses/:id
 * @desc    Xóa địa chỉ
 * @access  Protected (chỉ xóa được địa chỉ của mình)
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const address = await Address.findById(req.params.id);

    if (!address) {
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy địa chỉ" });
    }

    // Kiểm tra địa chỉ thuộc về user hiện tại
    if (address.accountId.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền truy cập" });
    }

    await Address.findByIdAndDelete(req.params.id);

    await logService.info(
      `User ${req.user.username} xóa địa chỉ ${req.params.id}`,
      req.user._id,
      {
        addressId: address._id,
      }
    );

    res.status(200).json({
      success: true,
      message: "Xóa địa chỉ thành công",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: err.message,
    });

    await logService.error(
      `Lỗi khi User ${req.user.username} xóa địa chỉ ${req.params.id}`,
      req.user?._id,
      {
        error: err.message,
      }
    );
  }
});

export default router;

