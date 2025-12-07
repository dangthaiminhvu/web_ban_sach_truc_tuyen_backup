import express from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import CartItem from "../models/CartItem.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();
/**
 * @route   GET /api/carts
 * @desc    Lấy danh sách giỏ hàng (admin thấy hết, user chỉ thấy của mình)
 * @access  Protected + permission "admin_panel.read"
 */

router.get(
  "/",
  verifyToken,
  checkPermission("carts", "read"),
  async (req, res) => {
    try {
      const {
        search,
        accountName,
        minTotalAmount,
        maxTotalAmount,
        page = 0,
        pageSize = 10,
      } = req.query;

      const pageNum = parseInt(page, 10) || 0;
      const pageSizeNum = parseInt(pageSize, 10) || 10;

      // Kiểm tra quyền admin
      const hasAdminAccess = req.user.role.permissions.some(
        (p) => p.resource === "admin_panel" && p.read
      );

      // === 1. Filter TRƯỚC lookup (field gốc của Cart) ===
      const preLookupFilters = [];

      // User thường chỉ thấy giỏ của chính họ (nhưng KHÔNG dùng find nữa)
      if (!hasAdminAccess) {
        preLookupFilters.push({
          accountId: new mongoose.Types.ObjectId(req.user._id),
        });
      }

      // Global search
      if (search) {
        const numSearch = parseFloat(search);
        const searchConditions = [];

        if (!isNaN(numSearch)) {
          searchConditions.push({ totalAmount: numSearch });
        }

        if (searchConditions.length > 0) {
          preLookupFilters.push({ $or: searchConditions });
        }
      }

      // Range totalAmount
      if (minTotalAmount !== undefined || maxTotalAmount !== undefined) {
        const range = {};
        if (minTotalAmount !== undefined)
          range.$gte = parseFloat(minTotalAmount);
        if (maxTotalAmount !== undefined)
          range.$lte = parseFloat(maxTotalAmount);
        preLookupFilters.push({ totalAmount: range });
      }

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      // === 2. Filter SAU lookup (field account) ===
      const postLookupFilters = [];

      if (accountName) {
        postLookupFilters.push({
          $or: [
            { "account.username": { $regex: accountName, $options: "i" } },
            { "account.email": { $regex: accountName, $options: "i" } },
            { "account.firstName": { $regex: accountName, $options: "i" } },
            { "account.lastName": { $regex: accountName, $options: "i" } },
          ],
        });
      }

      const postMatch =
        postLookupFilters.length > 0
          ? [{ $match: { $and: postLookupFilters } }]
          : [];

      // === 3. Pipeline chính ===
      const pipeline = [
        { $match: preMatch },

        // Lookup account
        {
          $lookup: {
            from: "accounts",
            localField: "accountId",
            foreignField: "_id",
            as: "account",
          },
        },
        { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },

        // Lookup cart items + book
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

        ...postMatch,

        { $sort: { updatedAt: -1 } },

        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: pageNum * pageSizeNum }, { $limit: pageSizeNum }],
          },
        },
      ];

      const result = await Cart.aggregate(pipeline);
      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data || [],
      });
    } catch (err) {
      console.error(err);
      await logService.error(`Lỗi khi xem danh sách giỏ hàng`, req.user?._id, {
        error: err.message,
        stack: err.stack,
      });
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

/**
 * @route   GET /api/carts/me
 * @desc    Lấy giỏ của chính user đang đăng nhập
 * @access  Protected
 */
router.get("/me", verifyToken, async (req, res) => {
  try {
    const cart = await Cart.aggregate([
      { $match: { accountId: new mongoose.Types.ObjectId(req.user._id) } },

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
            {
              $unwind: { path: "$book", preserveNullAndEmptyArrays: true },
            },
          ],
        },
      },
    ]);

    const result = cart?.[0] || null;

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/carts/:id
 * @desc    Lấy chi tiết 1 giỏ
 * @access  Owner hoặc dựa trên permission "read"
 */
router.get("/:id", verifyToken, async (req, res) => {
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
});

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
        return res.status(404).json({ success: false, message: "Not found" });
      const items = await CartItem.find({ cartId: cart._id }).populate(
        "bookId"
      );
      res
        .status(200)
        .json({ success: true, data: { ...cart.toObject(), items } });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

router.post("/", verifyToken, async (req, res) => {
  try {
    const existingCart = await Cart.findOne({ accountId: req.user._id });
    if (existingCart) {
      return res
        .status(200)
        .json({ success: true, message: "Đã có giỏ", data: existingCart });
    }
    const newCart = new Cart({ accountId: req.user._id });
    await newCart.save();
    res
      .status(201)
      .json({ success: true, message: "Tạo giỏ thành công", data: newCart });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

router.put(
  "/:id",
  verifyToken,
  checkPermission("carts", "update"),
  async (req, res) => {
    try {
      const updatedCart = await Cart.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
      );
      res.status(200).json({ success: true, data: updatedCart });
    } catch (err) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
);

router.delete(
  "/:id",
  verifyToken,
  checkPermission("carts", "delete"),
  async (req, res) => {
    try {
      await Cart.findByIdAndDelete(req.params.id);
      res.status(200).json({ success: true, message: "Xóa giỏ thành công" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

export default router;
