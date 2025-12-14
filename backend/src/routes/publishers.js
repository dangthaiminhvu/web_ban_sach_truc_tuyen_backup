import express from "express";
import Publisher from "../models/Publisher.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route GET /api/publishers
 * @desc Lấy danh sách tất cả nhà xuất bản
 * @access Public
 */
router.get("/", async (req, res) => {
  try {
    const { search, name, address, phone, email, taxCode } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Build filters array and combine later so we don't lose other criteria
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // Search text fields (global search)
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { taxCode: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Specific column filters
    if (name) {
      filters.push({ name: { $regex: name, $options: "i" } });
    }

    if (address) {
      filters.push({ address: { $regex: address, $options: "i" } });
    }

    if (phone) {
      filters.push({ phone: { $regex: phone, $options: "i" } });
    }

    if (email) {
      filters.push({ email: { $regex: email, $options: "i" } });
    }

    if (taxCode) {
      filters.push({ taxCode: { $regex: taxCode, $options: "i" } });
    }

    // Combine into matchStage
    if (filters.length > 0) {
      if (filters.length === 1) matchStage.$match = filters[0];
      matchStage.$and = filters;
    }

    const result = await Publisher.aggregate([
      { $match: matchStage.$and ? { $and: matchStage.$and } : {} },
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
    await logService.error(`Lỗi khi xem danh sách nhà xuất bản`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/publishers/trash/deleted
 * @desc    Lấy danh sách nhà xuất bản trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("publishers", "read"),
  async (req, res) => {
    try {
      const { search, name, address, phone, email, taxCode } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const filters = [];
      filters.push({ isDeleted: true });

      if (search) {
        filters.push({
          $or: [
            { name: { $regex: search, $options: "i" } },
            { address: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { taxCode: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (name) {
        filters.push({ name: { $regex: name, $options: "i" } });
      }

      if (address) {
        filters.push({ address: { $regex: address, $options: "i" } });
      }

      if (phone) {
        filters.push({ phone: { $regex: phone, $options: "i" } });
      }

      if (email) {
        filters.push({ email: { $regex: email, $options: "i" } });
      }

      if (taxCode) {
        filters.push({ taxCode: { $regex: taxCode, $options: "i" } });
      }

      const matchStage = filters.length > 0 ? { $and: filters } : {};

      const result = await Publisher.aggregate([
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
      await logService.error(
        `Lỗi khi xem thùng rác nhà xuất bản`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route GET /api/publishers/:id
 * @desc Lấy chi tiết 1 nhà xuất bản
 * @access Public
 */
router.get("/:id", async (req, res) => {
  try {
    const publisher = await Publisher.findById(req.params.id);
    if (!publisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });
    res.status(200).json({ success: true, data: publisher });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${
        req.user?.username || "Guest"
      } xem chi tiết nhà xuất bản ${req.params.id}`,
      req.user?._id ?? null,
      { error: err.message }
    );
  }
});

/**
 * @route POST /api/publishers
 * @desc Tạo mới nhà xuất bản
 * @access Phụ thuộc permission "create" của resource "publishers"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("publishers", "create"),
  async (req, res) => {
    try {
      const { name, address, phone, email, taxCode } = req.body;
      if (!name)
        return res
          .status(400)
          .json({ success: false, message: "Thiếu dữ liệu bắt buộc: name" });

      const newPublisher = new Publisher({
        name,
        address,
        phone,
        email,
        taxCode,
      });
      await newPublisher.save();
      res.status(201).json({
        success: true,
        message: "Tạo nhà xuất bản thành công",
        data: newPublisher,
      });
      await logService.info(
        `User ${req.user.username} tạo nhà xuất bản ${newPublisher._id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo nhà xuất bản`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route PUT /api/publishers/:id
 * @desc Cập nhật nhà xuất bản
 * @access Phụ thuộc permission "update" của resource "publishers"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const publisher = await Publisher.findById(req.params.id);
    if (!publisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });

    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "publishers"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedPublisher = await Publisher.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật nhà xuất bản thành công",
      data: updatedPublisher,
    });
    await logService.info(
      `User ${req.user.username} cập nhật nhà xuất bản ${req.params.id}`,
      req.user._id,
      { payload: req.body }
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} cập nhật nhà xuất bản ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route   PATCH /api/publishers/restore/:id
 * @desc    Khôi phục nhà xuất bản
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Logic check quyền thủ công (giữ nguyên style của bạn)
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "publishers"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    const publisher = await Publisher.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!publisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    res.json({
      success: true,
      message: "Đã khôi phục nhà xuất bản",
      data: publisher,
    });
    await logService.info(
      `User ${req.user.username} khôi phục nhà xuất bản ${publisher._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route DELETE /api/publishers/:id
 * @desc Xóa nhà xuất bản
 * @access Phụ thuộc permission "delete" của resource "publishers"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const publisher = await Publisher.findById(req.params.id);
    if (!publisher)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy nhà xuất bản" });

    if (req.user.role.name !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "publishers"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await Publisher.findByIdAndUpdate(req.params.id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    res
      .status(200)
      .json({ success: true, message: "Xóa nhà xuất bản thành công" });
    await logService.info(
      `User ${req.user.username} xóa nhà xuất bản ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa nhà xuất bản ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
