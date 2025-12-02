import express from "express";
import Company from "../models/Company.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/companies
 * @desc    Lấy danh sách tất cả công ty
 * @access  Phụ thuộc permission "read" của resource "companies"
 */
router.get("/", async (req, res) => {
  try {
    const {
      search,
      name,
      taxCode,
      description,
      storeAddress,
      mainPhone,
      mainEmail,
      status,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Build dynamic match
    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { taxCode: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { storeAddress: { $regex: search, $options: "i" } },
        { mainPhone: { $regex: search, $options: "i" } },
        { mainEmail: { $regex: search, $options: "i" } },
      ];
    }
    if (name) matchStage.name = { $regex: name, $options: "i" };
    if (taxCode) matchStage.taxCode = { $regex: taxCode, $options: "i" };
    if (description)
      matchStage.description = { $regex: description, $options: "i" };
    if (storeAddress)
      matchStage.storeAddress = { $regex: storeAddress, $options: "i" };
    if (mainPhone) matchStage.mainPhone = { $regex: mainPhone, $options: "i" };
    if (mainEmail) matchStage.mainEmail = { $regex: mainEmail, $options: "i" };
    if (status) matchStage.status = status.toUpperCase();

    // Kết hợp search + column filters
    const filters = [];

    // search text
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { taxCode: { $regex: search, $options: "i" } },
          { description: { $regex: search, $options: "i" } },
          { storeAddress: { $regex: search, $options: "i" } },
          { mainPhone: { $regex: search, $options: "i" } },
          { mainEmail: { $regex: search, $options: "i" } },
        ],
      });
    }

    // column filters
    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const result = await Company.aggregate([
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
    await logService.error(`Lỗi khi xem danh sách công ty`, null, {
      error: err.message,
    });
  }
});

/**
 * @route   GET /api/companies/:id
 * @desc    Lấy chi tiết một công ty
 * @access  Dựa trên permission "read"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("companies", "read"),
  async (req, res) => {
    try {
      const company = await Company.findById(req.params.id);
      if (!company)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy công ty" });
      res.status(200).json({ success: true, data: company });
      await logService.info(
        `User ${req.user.username} xem chi tiết công ty ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết công ty ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/companies
 * @desc    Tạo mới một công ty
 * @access  Phụ thuộc permission "create"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("companies", "create"),
  async (req, res) => {
    try {
      const newCompany = new Company(req.body);
      await newCompany.save();
      res.status(201).json({
        success: true,
        message: "Tạo công ty thành công",
        data: newCompany,
      });
      await logService.info(
        `User ${req.user.username} tạo công ty ${newCompany._id}`,
        req.user._id,
        { name: newCompany.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo công ty",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo công ty`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/companies/:id
 * @desc    Cập nhật thông tin công ty
 * @access  Dựa trên permission "update"
 */
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy công ty" });

    // Nếu không phải ADMIN, kiểm tra permission update
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "companies"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền cập nhật" });
    }

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật thành công",
      data: updatedCompany,
    });
    await logService.info(
      `User ${req.user.username} cập nhật công ty ${req.params.id}`,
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
      `Lỗi khi User ${req.user?.username} cập nhật công ty ${req.params.id}`,
      req.user?._id,
      { error: err.message, payload: req.body }
    );
  }
});

/**
 * @route   DELETE /api/companies/:id
 * @desc    Xóa công ty
 * @access  Dựa trên permission "delete"
 */
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy công ty" });

    // Nếu không phải ADMIN, kiểm tra permission delete
    if (req.user.role.name !== "ADMIN") {
      const canDelete = req.user.role.permissions.find(
        (p) => p.resource === "companies"
      )?.delete;
      if (!canDelete)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền xóa" });
    }

    await Company.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Xóa công ty thành công" });
    await logService.info(
      `User ${req.user.username} xóa công ty ${req.params.id}`,
      req.user._id
    );
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Lỗi server", error: err.message });
    await logService.error(
      `Lỗi khi User ${req.user?.username} xóa công ty ${req.params.id}`,
      req.user?._id,
      { error: err.message }
    );
  }
});

export default router;
