import express from "express";
import Branch from "../models/Branch.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/branches
 * @desc    Lấy danh sách tất cả chi nhánh kèm thông tin công ty.
 *          API hỗ trợ tìm kiếm theo nhiều trường (name, email, phone, address),
 *          lọc theo trạng thái (status), lọc theo tên công ty (companyName),
 *          và tìm kiếm toàn diện (search).
 *
 *          Quá trình xử lý gồm:
 *          1. Xây dựng điều kiện lọc ban đầu bằng khối lệnh `$match`
 *             để lọc trực tiếp trên collection branches theo các trường
 *             name/email/address/phone/status.
 *
 *          2. Thực hiện `$lookup` sang bảng companies để lấy thông tin công ty
 *             thông qua khóa ngoại `companyId`.
 *
 *          3. Lọc tiếp theo tên công ty bằng khối `$match` thứ hai (sau lookup)
 *             với điều kiện `"company.name"`.
 *
 *          4. Phân trang và tính tổng số bản ghi bằng khối `$facet`,
 *             trong đó:
 *               - `metadata`: sử dụng `$count` để đếm tổng số bản ghi sau khi lọc.
 *               - `data`: sử dụng `$skip` và `$limit` để trả về trang dữ liệu mong muốn.
 *
 *          5. Trả về kết quả gồm tổng số bản ghi (totalCount) và danh sách chi nhánh.
 *
 * @access  Không yêu cầu quyền gì.
 */

router.get("/", async (req, res) => {
  try {
    const { search, name, address, phone, email, status, companyName } =
      req.query;
    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const matchStage = {};
    const filters = [];

    // Search text fields
    if (search) {
      filters.push({
        $or: [
          { name: { $regex: search, $options: "i" } },
          { address: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ],
      });
    }

    if (name) filters.push({ name: { $regex: name, $options: "i" } });
    if (address) filters.push({ address: { $regex: address, $options: "i" } });
    if (phone) filters.push({ phone: { $regex: phone, $options: "i" } });
    if (email) filters.push({ email: { $regex: email, $options: "i" } });
    if (status) filters.push({ status: status.toUpperCase() });

    if (filters.length > 0) {
      matchStage.$and = filters;
    }

    const lookupStages = [
      {
        $lookup: {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      {
        $unwind: { path: "$company", preserveNullAndEmptyArrays: true },
      },
    ];

    const postLookupMatch = {};

    if (companyName) {
      postLookupMatch["company.name"] = {
        $regex: companyName,
        $options: "i",
      };
    }

    const pipeline = [
      { $match: matchStage },
      ...lookupStages,
      ...(Object.keys(postLookupMatch).length > 0
        ? [{ $match: postLookupMatch }]
        : []),
      { $sort: { orderDate: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];
    const result = await Branch.aggregate(pipeline);
    const total =
      result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
    await logService.error(`Lỗi khi xem danh sách chi nhánh`, null, {
      error: err.message,
    });
  }
});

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
      await logService.info(
        `User ${req.user.username} xem chi tiết chi nhánh ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết chi nhánh ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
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
      res.status(201).json({
        success: true,
        message: "Tạo chi nhánh thành công",
        data: newBranch,
      });
      await logService.info(
        `User ${req.user.username} tạo chi nhánh ${newBranch._id}`,
        req.user._id,
        { name: newBranch.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo chi nhánh",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo chi nhánh`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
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
      res.status(200).json({
        success: true,
        message: "Cập nhật chi nhánh thành công",
        data: updatedBranch,
      });
    } catch (err) {
      res.status(400).json({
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
      await logService.info(
        `User ${req.user.username} xóa chi nhánh ${deletedBranch._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa chi nhánh ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
