import express from "express";
import Distributor from "../models/Distributor.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/distributors
 * @desc    Lấy danh sách tất cả distributors kèm thông tin công ty.
 *          API hỗ trợ:
 *          - Tìm kiếm theo nhiều trường: name, email, phone, address, contactPerson.
 *          - Lọc theo trạng thái distributor (status: ACTIVE / INACTIVE).
 *          - Lọc theo tên công ty (companyName).
 *          - Tìm kiếm toàn diện (search) trên tất cả các trường trên.
 *
 *          Quá trình xử lý:
 *          1. Xây dựng điều kiện lọc ban đầu với khối lệnh `$match`
 *             để lọc trực tiếp trên collection distributors theo các trường
 *             name, email, phone, address, contactPerson, status.
 *
 *          2. Thực hiện `$lookup` sang collection companies
 *             để lấy thông tin công ty tương ứng thông qua khóa ngoại `companyId`.
 *
 *          3. Thực hiện `$unwind` trên field company để biến mảng thành object,
 *             đồng thời giữ lại các distributor không có công ty (`preserveNullAndEmptyArrays: true`).
 *
 *          4. Lọc thêm theo tên công ty bằng `$match` sau khi `$lookup`,
 *             với điều kiện `"company.name"`.
 *
 *          5. Phân trang và đếm tổng số bản ghi bằng `$facet`:
 *               - `metadata`: dùng `$count` để đếm tổng số bản ghi sau khi lọc.
 *               - `data`: dùng `$skip` và `$limit` để trả về trang dữ liệu mong muốn.
 *
 *          6. Trả về kết quả:
 *               - `totalCount`: tổng số distributor sau khi lọc.
 *               - `data`: danh sách distributor trong trang hiện tại,
 *                 mỗi object có thêm field `company` chứa thông tin công ty.
 *
 * @access  Không yêu cầu quyền.
 */

router.get("/", async (req, res) => {
  try {
    const {
      search,
      name,
      address,
      phone,
      email,
      contactPerson,
      status,
      companyName,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // === 1. Filter TRƯỚC lookup (chỉ dùng field gốc của Distributor) ===
    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    // Global search
    if (search) {
      preLookupFilters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { contactPerson: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Filter theo từng cột
    if (name) {
      preLookupFilters.push({ name: { $regex: name, $options: "i" } });
    }
    if (address) {
      preLookupFilters.push({ address: { $regex: address, $options: "i" } });
    }
    if (phone) {
      preLookupFilters.push({ phone: { $regex: phone, $options: "i" } });
    }
    if (email) {
      preLookupFilters.push({ email: { $regex: email, $options: "i" } });
    }
    if (contactPerson) {
      preLookupFilters.push({
        contactPerson: { $regex: contactPerson, $options: "i" },
      });
    }
    if (status) {
      preLookupFilters.push({ status: status.toUpperCase() });
    }

    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Filter SAU lookup (dùng field từ Company) ===
    const postLookupFilters = [];

    if (companyName) {
      postLookupFilters.push({
        "company.name": { $regex: companyName, $options: "i" },
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    // === 3. Aggregation pipeline ===
    const pipeline = [
      { $match: preMatch },

      // Join với Company
      {
        $lookup: {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },

      // Lọc theo company.name (nếu có)
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      // Sắp xếp (dùng createdAt vì Distributor không có orderDate)
      { $sort: { createdAt: -1 } },

      // Phân trang + đếm tổng
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    const result = await Distributor.aggregate(pipeline);

    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data || [],
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách nhà phân phối`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/distributors/trash/deleted
 * @desc    Lấy danh sách distributor trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("distributors", "read"),
  async (req, res) => {
    try {
      const {
        search,
        name,
        address,
        phone,
        email,
        contactPerson,
        status,
        companyName,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      if (search) {
        preLookupFilters.push({
          $or: [
            { name: { $regex: search, $options: "i" } },
            { address: { $regex: search, $options: "i" } },
            { phone: { $regex: search, $options: "i" } },
            { email: { $regex: search, $options: "i" } },
            { contactPerson: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (name) {
        preLookupFilters.push({ name: { $regex: name, $options: "i" } });
      }

      if (address) {
        preLookupFilters.push({ address: { $regex: address, $options: "i" } });
      }

      if (phone) {
        preLookupFilters.push({ phone: { $regex: phone, $options: "i" } });
      }

      if (email) {
        preLookupFilters.push({ email: { $regex: email, $options: "i" } });
      }

      if (contactPerson) {
        preLookupFilters.push({
          contactPerson: { $regex: contactPerson, $options: "i" },
        });
      }

      if (status) {
        preLookupFilters.push({ status: status.toUpperCase() });
      }

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (companyName) {
        postLookupFilters.push({
          "company.name": { $regex: companyName, $options: "i" },
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        { $match: preMatch },
        {
          $lookup: {
            from: "companies",
            localField: "companyId",
            foreignField: "_id",
            as: "company",
          },
        },
        { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Distributor.aggregate(pipeline);

      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data || [],
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi xem thùng rác nhà phân phối`,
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
    if (req.user.role.name !== "ADMIN") {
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
 * @route   PATCH /api/distributors/restore/:id
 * @desc    Khôi phục distributor
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Logic check quyền thủ công giống code cũ của bạn
    if (req.user.role.name !== "ADMIN") {
      const canUpdate = req.user.role.permissions.find(
        (p) => p.resource === "distributors"
      )?.update;
      if (!canUpdate)
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền khôi phục" });
    }

    const distributor = await Distributor.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );
    if (!distributor)
      return res
        .status(404)
        .json({ success: false, message: "Không tìm thấy trong thùng rác" });

    res.json({
      success: true,
      message: "Đã khôi phục distributor",
      data: distributor,
    });
    await logService.info(
      `User ${req.user.username} khôi phục distributor ${distributor._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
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
    if (req.user.role.name !== "ADMIN") {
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
