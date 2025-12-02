import express from "express";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();

router.get(
  "/",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      const { search, accountName, minTotalAmount, maxTotalAmount } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      // 1. Match ban đầu
      const matchStage = hasAdminAccess
        ? {}
        : { accountId: new mongoose.Types.ObjectId(req.user._id) };

      // filter range
      if (minTotalAmount || maxTotalAmount) {
        matchStage.totalAmount = {};
        if (minTotalAmount)
          matchStage.totalAmount.$gte = parseFloat(minTotalAmount);
        if (maxTotalAmount)
          matchStage.totalAmount.$lte = parseFloat(maxTotalAmount);
      }

      // 2. Lookup account + items + book
      const lookupStages = [
        {
          $lookup: {
            from: "accounts",
            localField: "accountId",
            foreignField: "_id",
            as: "account",
          },
        },
        { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "cartitems",
            localField: "_id",
            foreignField: "cartId",
            as: "items",
            pipeline: [
              {
                $lookup: {
                  from: "books",
                  localField: "bookId",
                  foreignField: "_id",
                  as: "book",
                },
              },
              { $unwind: { path: "$book", preserveNullAndEmptyArrays: true } },
            ],
          },
        },
      ];

      // 3. Match sau lookup (accountName)
      const postLookupMatch = {};
      if (accountName) {
        postLookupMatch.$or = [
          { "account.username": { $regex: accountName, $options: "i" } },
          { "account.email": { $regex: accountName, $options: "i" } },
        ];
      }

      const pipeline = [
        { $match: matchStage },
        ...lookupStages,
        ...(Object.keys(postLookupMatch).length > 0
          ? [{ $match: postLookupMatch }]
          : []),
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Cart.aggregate(pipeline);
      const total = result[0].metadata.length ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem giỏ hàng`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/carts/:id
 * @desc    Lấy chi tiết 1 giỏ
 * @access  Owner hoặc dựa trên permission "read"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      const cart = await Cart.findById(req.params.id).populate(
        "accountId",
        "username email"
      );
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

      // Nếu không phải ADMIN, chỉ owner mới truy cập
      if (
        req.user.role.name !== "ADMIN" &&
        cart.accountId._id.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      res.status(200).json({ success: true, data: cart });
      await logService.info(
        `User ${req.user.username} xem chi tiết giỏ ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/carts
 * @desc    Tạo giỏ mới cho user
 * @access  Phụ thuộc permission "create"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("carts", "create"),
  async (req, res) => {
    try {
      const existingCart = await Cart.findOne({ accountId: req.user._id });
      if (existingCart) {
        return res
          .status(400)
          .json({ success: false, message: "Người dùng đã có giỏ" });
      }

      const newCart = new Cart({ accountId: req.user._id });
      await newCart.save();
      res
        .status(201)
        .json({ success: true, message: "Tạo giỏ thành công", data: newCart });
      await logService.info(
        `User ${req.user.username} tạo giỏ ${newCart._id}`,
        req.user._id
      );
    } catch (err) {
      res.status(400).json({
        success: false,
        message: "Không thể tạo giỏ",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo giỏ`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/carts/:id
 * @desc    Cập nhật giỏ
 * @access  Owner hoặc dựa trên permission "update"
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("carts", "update"),
  async (req, res) => {
    try {
      console.log("DEBUG role:", req.user.role);

      const cart = await Cart.findById(req.params.id);
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

      if (
        req.user.role.name !== "ADMIN" &&
        cart.accountId.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      // Kiểm tra permission update nếu không phải owner
      if (req.user.role.name !== "ADMIN") {
        const canUpdate = req.user.role.permissions.find(
          (p) => p.resource === "carts"
        )?.update;
        if (!canUpdate)
          return res
            .status(403)
            .json({ success: false, message: "Không đủ quyền cập nhật" });
      }

      const updatedCart = await Cart.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
        }
      );
      res.status(200).json({
        success: true,
        message: "Cập nhật giỏ thành công",
        data: updatedCart,
      });
      await logService.info(
        `User ${req.user.username} cập nhật giỏ ${req.params.id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   DELETE /api/carts/:id
 * @desc    Xóa giỏ
 * @access  Owner hoặc dựa trên permission "delete"
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("carts", "delete"),
  async (req, res) => {
    try {
      const cart = await Cart.findById(req.params.id);
      if (!cart)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy giỏ" });

      if (
        req.user.role.name !== "ADMIN" &&
        cart.accountId.toString() !== req.user._id.toString()
      ) {
        return res
          .status(403)
          .json({ success: false, message: "Không đủ quyền truy cập" });
      }

      // Nếu không phải ADMIN, kiểm tra permission delete
      if (req.user.role.name !== "ADMIN") {
        const canDelete = req.user.role.permissions.find(
          (p) => p.resource === "carts"
        )?.delete;
        if (!canDelete)
          return res
            .status(403)
            .json({ success: false, message: "Không đủ quyền xóa" });
      }

      await Cart.findByIdAndDelete(req.params.id);
      res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
      await logService.info(
        `User ${req.user.username} xóa giỏ ${req.params.id}`,
        req.user._id
      );
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa giỏ ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
