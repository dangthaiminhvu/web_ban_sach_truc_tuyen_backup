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

    const matchStage = {};

    // Search text fields
    if (search) {
      matchStage.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { contactPerson: { $regex: search, $options: "i" } },
      ];
    }

    if (name) matchStage.name = { $regex: name, $options: "i" };
    if (address) matchStage.address = { $regex: address, $options: "i" };
    if (phone) matchStage.phone = { $regex: phone, $options: "i" };
    if (email) matchStage.email = { $regex: email, $options: "i" };
    if (contactPerson)
      matchStage.contactPerson = {
        $regex: contactPerson,
        $options: "i",
      };

    if (status) matchStage.status = status.toUpperCase();

    const lookupStages = [
      {
        $lookup: {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      },
      { $unwind: { path: "$company", preserveNullAndEmptyArrays: true } },
    ];

    const postLookupMatch = {};

    if (companyName) {
      postLookupMatch["company.name"] = {
        $regex: companyName,
        $options: "i",
      };
    }

    const result = await Distributor.aggregate([
      { $match: matchStage },
      ...lookupStages,
      { $match: postLookupMatch },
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
    await logService.error(`Lỗi khi xem danh sách distributors`, null, {
      error: err.message,
    });
  }
});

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
