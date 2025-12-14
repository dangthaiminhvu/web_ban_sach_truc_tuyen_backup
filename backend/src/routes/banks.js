import express from "express";
import Bank from "../models/Bank.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

/**
 * @route   GET /api/banks
 * @desc    Lấy danh sách tất cả ngân hàng
 * @access  Có thể kiểm soát bằng permission
 */
router.get(
  "/",
  verifyToken,
  checkPermission("banks", "read"),
  async (req, res) => {
    try {
      const {
        search,
        bankName,
        branchName,
        accountName,
        accountNumber,
        swiftCode,
        companyName,
        isActive,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      // Build dynamic match
      const matchStage = {};
      matchStage.isDeleted = { $ne: true };

      // Search text fields
      if (search) {
        matchStage.$or = [
          { bankName: { $regex: search, $options: "i" } },
          { branchName: { $regex: search, $options: "i" } },
          { accountName: { $regex: search, $options: "i" } },
          { accountNumber: { $regex: search, $options: "i" } },
          { swiftCode: { $regex: search, $options: "i" } },
        ];
      }
      if (bankName) matchStage.bankName = { $regex: bankName, $options: "i" };
      if (branchName)
        matchStage.branchName = { $regex: branchName, $options: "i" };
      if (accountName)
        matchStage.accountName = { $regex: accountName, $options: "i" };
      if (accountNumber)
        matchStage.accountNumber = { $regex: accountNumber, $options: "i" };
      if (swiftCode)
        matchStage.swiftCode = { $regex: swiftCode, $options: "i" };
      if (isActive !== undefined) matchStage.isActive = isActive === "true";

      // Lookup stages
      const lookups = [
        {
          from: "companies",
          localField: "companyId",
          foreignField: "_id",
          as: "company",
        },
      ];

      const lookupStages = lookups.flatMap((l) => [
        { $lookup: l },
        { $unwind: { path: `$${l.as}`, preserveNullAndEmptyArrays: true } },
      ]);

      // Kết hợp search + column filters
      const filters = [];

      // search text
      if (search) {
        filters.push({
          $or: [
            { bankName: { $regex: search, $options: "i" } },
            { branchName: { $regex: search, $options: "i" } },
            { accountName: { $regex: search, $options: "i" } },
            { accountNumber: { $regex: search, $options: "i" } },
            { swiftCode: { $regex: search, $options: "i" } },
          ],
        });
      }

      // column filters
      if (companyName)
        filters.push({
          "company.name": { $regex: companyName, $options: "i" },
        });

      if (filters.length > 0) {
        matchStage.$and = filters;
      }

      const result = await Bank.aggregate([
        ...lookupStages,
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
      await logService.error(`Lỗi khi xem danh sách ngân hàng`, null, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/banks/trash/deleted
 * @desc    Lấy danh sách ngân hàng trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("banks", "read"),
  async (req, res) => {
    try {
      const {
        search,
        bankName,
        branchName,
        accountName,
        accountNumber,
        swiftCode,
        companyName,
        isActive,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      if (search) {
        preLookupFilters.push({
          $or: [
            { bankName: { $regex: search, $options: "i" } },
            { branchName: { $regex: search, $options: "i" } },
            { accountName: { $regex: search, $options: "i" } },
            { accountNumber: { $regex: search, $options: "i" } },
            { swiftCode: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (bankName) {
        preLookupFilters.push({
          bankName: { $regex: bankName, $options: "i" },
        });
      }

      if (branchName) {
        preLookupFilters.push({
          branchName: { $regex: branchName, $options: "i" },
        });
      }

      if (accountName) {
        preLookupFilters.push({
          accountName: { $regex: accountName, $options: "i" },
        });
      }

      if (accountNumber) {
        preLookupFilters.push({
          accountNumber: { $regex: accountNumber, $options: "i" },
        });
      }

      if (swiftCode) {
        preLookupFilters.push({
          swiftCode: { $regex: swiftCode, $options: "i" },
        });
      }

      if (isActive !== undefined) {
        preLookupFilters.push({ isActive: isActive === "true" });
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

      const result = await Bank.aggregate(pipeline);
      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác ngân hàng`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/banks/:id
 * @desc    Lấy chi tiết 1 ngân hàng
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("banks", "read"),
  async (req, res) => {
    try {
      const bank = await Bank.findById(req.params.id).populate(
        "companyId",
        "name taxCode"
      );
      if (!bank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res.status(200).json({ success: true, data: bank });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/banks
 * @desc    Tạo mới ngân hàng
 */
router.post(
  "/",
  verifyToken,
  checkPermission("banks", "create"),
  async (req, res) => {
    try {
      const newBank = new Bank(req.body);
      await newBank.save();
      res.status(201).json({
        success: true,
        message: "Tạo ngân hàng thành công",
        data: newBank,
      });
      await logService.info(
        `User ${req.user.username} tạo ngân hàng ${newBank._id}`,
        req.user._id,
        { bankName: newBank.name }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo ngân hàng",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo ngân hàng`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/banks/:id
 * @desc    Cập nhật ngân hàng
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("banks", "update"),
  async (req, res) => {
    try {
      const updatedBank = await Bank.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );
      if (!updatedBank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: updatedBank,
      });
      await logService.info(
        `User ${req.user.username} cập nhật ngân hàng ${updatedBank._id}`,
        req.user._id,
        { changes: req.body }
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Cập nhật thất bại",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} cập nhật ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message, changes: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/banks/restore/:id
 * @desc    Khôi phục ngân hàng
 */
router.patch(
  "/restore/:id",
  verifyToken,
  checkPermission("banks", "update"),
  async (req, res) => {
    try {
      const bank = await Bank.findOneAndUpdate(
        { _id: req.params.id, isDeleted: true },
        { isDeleted: false, deletedAt: null },
        { new: true }
      );
      if (!bank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy trong thùng rác" });

      res.json({
        success: true,
        message: "Đã khôi phục ngân hàng",
        data: bank,
      });
      await logService.info(
        `User ${req.user.username} khôi phục ngân hàng ${bank._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   DELETE /api/banks/:id
 * @desc    Xóa ngân hàng
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("banks", "delete"),
  async (req, res) => {
    try {
      const deletedBank = await Bank.findByIdAndUpdate(
        req.params.id,
        { isDeleted: true, deletedAt: new Date() },
        { new: true }
      );
      if (!deletedBank)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy ngân hàng" });
      res
        .status(200)
        .json({ success: true, message: "Xóa ngân hàng thành công" });
      await logService.info(
        `User ${req.user.username} xóa ngân hàng ${deletedBank._id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa ngân hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
