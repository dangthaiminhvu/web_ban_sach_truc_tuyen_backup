import express from "express";
import Distributor from "../models/Distributor.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/distributors
 * @desc    Lấy danh sách tất cả distributor
 * @access  Phụ thuộc permission "read" của resource "distributors"
 */
router.get(
  "/",
  verifyToken,
  checkPermission("distributors", "read"),
  async (req, res) => {
    try {
      const distributors = await Distributor.find().populate(
        "companyId",
        "name"
      );
      res.status(200).json({
        success: true,
        count: distributors.length,
        data: distributors,
      });
      await logService.info(
        `User ${req.user.username} xem danh sách distributors`,
        req.user._id,
        { count: distributors.length }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem danh sách distributors`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   GET /api/distributors/:id
 * @desc    Lấy chi tiết 1 distributor
 * @access  Phụ thuộc permission "read"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("distributors", "read"),
  async (req, res) => {
    try {
      const distributor = await Distributor.findById(req.params.id).populate(
        "companyId",
        "name"
      );
      if (!distributor)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy distributor" });
      res.status(200).json({ success: true, data: distributor });
      await logService.info(
        `User ${req.user.username} xem chi tiết distributor ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết distributor ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/distributors
 * @desc    Tạo mới distributor
 * @access  Phụ thuộc permission "create"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("distributors", "create"),
  async (req, res) => {
    try {
      const newDistributor = new Distributor(req.body);
      await newDistributor.save();
      res.status(201).json({
        success: true,
        message: "Tạo distributor thành công",
        data: newDistributor,
      });
      await logService.info(
        `User ${req.user.username} tạo distributor ${newDistributor._id}`,
        req.user._id,
        { name: newDistributor.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo distributor",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo distributor`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/distributors/:id
 * @desc    Cập nhật distributor
 * @access  Phụ thuộc permission "update"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const distributor = await Distributor.findById(req.params.id);
    if (!distributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy distributor" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "distributors"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedDistributor = await Distributor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedDistributor,
    });
    await logService.info(
      `User ${req.user.username} cập nhật distributor ${req.params.id}`,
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
      `Lỗi khi User ${req.user?.username} cập nhật distributor ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route   DELETE /api/distributors/:id
 * @desc    Xóa distributor
 * @access  Phụ thuộc permission "delete"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const distributor = await Distributor.findById(req.params.id);
    if (!distributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy distributor" });

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "distributors"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await Distributor.findByIdAndDelete(req.params.id);
    res
      .status(200)
      .json({ success: true, message: "Xóa distributor thành công" });
    await logService.info(
      `User ${req.user.username} xóa distributor ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa distributor ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
