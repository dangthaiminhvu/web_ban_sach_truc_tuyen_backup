import express from "express";
import Company from "../models/Company.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();
/**
 * @route   GET /api/companies
 * @desc    Lấy danh sách công ty + lọc động + phân trang
 * @access  Protected (tùy bạn thêm verifyToken + permission nếu cần)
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

    // Mảng chứa tất cả điều kiện lọc
    const filters = [];
    filters.push({ isDeleted: { $ne: true } });

    // 1. Global search trên nhiều field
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

    // 2. Filter theo từng cột cụ thể
    if (name) {
      filters.push({ name: { $regex: name, $options: "i" } });
    }
    if (taxCode) {
      filters.push({ taxCode: { $regex: taxCode, $options: "i" } });
    }
    if (description) {
      filters.push({ description: { $regex: description, $options: "i" } });
    }
    if (storeAddress) {
      filters.push({ storeAddress: { $regex: storeAddress, $options: "i" } });
    }
    if (mainPhone) {
      filters.push({ mainPhone: { $regex: mainPhone, $options: "i" } });
    }
    if (mainEmail) {
      filters.push({ mainEmail: { $regex: mainEmail, $options: "i" } });
    }
    if (status) {
      filters.push({ status: status.toUpperCase() });
    }

    // 3. Tạo match stage cuối cùng
    const matchStage = filters.length > 0 ? { $and: filters } : {};

    // 4. Aggregation pipeline (không cần lookup)
    const result = await Company.aggregate([
      { $match: matchStage },
      { $sort: { createdAt: -1 } }, // Dùng createdAt thay vì orderDate (Company không có orderDate)
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ]);

    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách công ty`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/companies/trash/deleted
 * @desc    Lấy danh sách công ty trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("companies", "read"),
  async (req, res) => {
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

      const filters = [];
      filters.push({ isDeleted: true });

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

      if (name) {
        filters.push({ name: { $regex: name, $options: "i" } });
      }

      if (taxCode) {
        filters.push({ taxCode: { $regex: taxCode, $options: "i" } });
      }

      if (description) {
        filters.push({ description: { $regex: description, $options: "i" } });
      }

      if (storeAddress) {
        filters.push({ storeAddress: { $regex: storeAddress, $options: "i" } });
      }

      if (mainPhone) {
        filters.push({ mainPhone: { $regex: mainPhone, $options: "i" } });
      }

      if (mainEmail) {
        filters.push({ mainEmail: { $regex: mainEmail, $options: "i" } });
      }

      if (status) {
        filters.push({ status: status.toUpperCase() });
      }

      const matchStage = filters.length > 0 ? { $and: filters } : {};

      const result = await Company.aggregate([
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
      await logService.error(`Lỗi khi xem thùng rác công ty`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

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
 * @route   PATCH /api/companies/restore/:id
 * @desc    Khôi phục công ty
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Logic check quyền thủ công giống code cũ của bạn (hoặc dùng checkPermission nếu muốn)
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "companies"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    const company = await Company.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!company)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    res.json({ success: true, message: "Đã khôi phục công ty", data: company });
    await logService.info(
      `User ${req.user.username} khôi phục công ty ${company._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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
