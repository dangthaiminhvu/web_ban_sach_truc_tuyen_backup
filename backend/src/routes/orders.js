import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import OrderDetail from "../models/OrderDetail.js";
import Book from "../models/Book.js";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";

const router = express.Router();
/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách đơn hàng (admin thấy hết, user chỉ thấy của mình)
 * @access  Protected + permission-based
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      search,
      status,
      paymentMethod,
      shippingAddress,
      accountName,

      minOrderDate,
      maxOrderDate,
      minTotalAmount,
      maxTotalAmount,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // Kiểm tra quyền admin_panel để xem tất cả đơn
    const hasAdminAccess = req.user.role.permissions.some(
      (p) => p.resource === "admin_panel" && p.read
    );

    // === 1. Các filter TRƯỚC lookup (chỉ dùng field gốc của Order) ===
    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    // Nếu không phải admin → chỉ lấy đơn của chính mình
    if (!hasAdminAccess) {
      preLookupFilters.push({
        accountId: new mongoose.Types.ObjectId(req.user._id),
      });
    }

    // Global search trên các field gốc
    if (search) {
      preLookupFilters.push({
        $or: [
          { shippingAddress: { $regex: search, $options: "i" } },
          { status: { $regex: search, $options: "i" } },
          { paymentMethod: { $regex: search, $options: "i" } },
        ],
      });
    }

    // Filter cụ thể trên field gốc
    if (shippingAddress) {
      preLookupFilters.push({
        shippingAddress: { $regex: shippingAddress, $options: "i" },
      });
    }
    if (status) {
      preLookupFilters.push({ status: status.toUpperCase() });
    }
    if (paymentMethod) {
      preLookupFilters.push({ paymentMethod: paymentMethod.toUpperCase() });
    }

    // Range filters (numeric + date)
    const addRange = (field, min, max, isDate = false) => {
      if (min !== undefined || max !== undefined) {
        const range = {};
        if (min !== undefined)
          range.$gte = isDate ? new Date(min) : parseFloat(min);
        if (max !== undefined)
          range.$lte = isDate ? new Date(max) : parseFloat(max);
        preLookupFilters.push({ [field]: range });
      }
    };

    addRange("orderDate", minOrderDate, maxOrderDate, true);
    addRange("totalAmount", minTotalAmount, maxTotalAmount);

    const preMatch =
      preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

    // === 2. Các filter SAU lookup (dùng field từ account) ===
    const postLookupFilters = [];

    if (accountName) {
      postLookupFilters.push({
        $or: [
          { "account.firstName": { $regex: accountName, $options: "i" } },
          { "account.lastName": { $regex: accountName, $options: "i" } },
          { "account.username": { $regex: accountName, $options: "i" } },
        ],
      });
    }

    const postMatch =
      postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

    // === 3. Pipeline chính ===
    const pipeline = [
      // Lọc trước (luôn có, kể cả rỗng)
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

      // Lookup order details + book
      {
        $lookup: {
          from: "orderdetails",
          localField: "_id",
          foreignField: "orderId",
          as: "orderDetails",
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
            // Có thể thêm $project để chọn field nếu cần
          ],
        },
      },

      // Lọc sau lookup (accountName)
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),

      // Sắp xếp + phân trang
      { $sort: { orderDate: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [{ $skip: page * pageSize }, { $limit: pageSize }],
        },
      },
    ];

    const result = await Order.aggregate(pipeline);

    const total = result[0]?.metadata[0]?.total || 0;

    res.status(200).json({
      success: true,
      totalCount: total,
      data: result[0].data,
    });
  } catch (err) {
    console.error(err);
    await logService.error(`Lỗi khi xem danh sách đơn hàng`, null, {
      error: err.message,
      stack: err.stack,
    });
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   GET /api/orders/trash/deleted
 * @desc    Lấy danh sách đơn hàng trong thùng rác
 */
router.get(
  "/trash/deleted",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const {
        search,
        status,
        paymentMethod,
        shippingAddress,
        accountName,
        minOrderDate,
        maxOrderDate,
        minTotalAmount,
        maxTotalAmount,
      } = req.query;

      const page = parseInt(req.query.page) || 0;
      const pageSize = parseInt(req.query.pageSize) || 10;

      const hasAdminAccess = req.user.role.permissions.some(
        (p) => p.resource === "admin_panel" && p.read
      );

      const preLookupFilters = [];
      preLookupFilters.push({ isDeleted: true });

      if (!hasAdminAccess) {
        preLookupFilters.push({
          accountId: new mongoose.Types.ObjectId(req.user._id),
        });
      }

      if (search) {
        preLookupFilters.push({
          $or: [
            { shippingAddress: { $regex: search, $options: "i" } },
            { status: { $regex: search, $options: "i" } },
            { paymentMethod: { $regex: search, $options: "i" } },
          ],
        });
      }

      if (shippingAddress) {
        preLookupFilters.push({
          shippingAddress: { $regex: shippingAddress, $options: "i" },
        });
      }

      if (status) {
        preLookupFilters.push({ status: status.toUpperCase() });
      }

      if (paymentMethod) {
        preLookupFilters.push({ paymentMethod: paymentMethod.toUpperCase() });
      }

      const addRange = (field, min, max, isDate = false) => {
        if (min !== undefined || max !== undefined) {
          const range = {};
          if (min !== undefined)
            range.$gte = isDate ? new Date(min) : parseFloat(min);
          if (max !== undefined)
            range.$lte = isDate ? new Date(max) : parseFloat(max);
          preLookupFilters.push({ [field]: range });
        }
      };

      addRange("orderDate", minOrderDate, maxOrderDate, true);
      addRange("totalAmount", minTotalAmount, maxTotalAmount);

      const preMatch =
        preLookupFilters.length > 0 ? { $and: preLookupFilters } : {};

      const postLookupFilters = [];

      if (accountName) {
        postLookupFilters.push({
          $or: [
            { "account.firstName": { $regex: accountName, $options: "i" } },
            { "account.lastName": { $regex: accountName, $options: "i" } },
            { "account.username": { $regex: accountName, $options: "i" } },
          ],
        });
      }

      const postMatch =
        postLookupFilters.length > 0 ? { $and: postLookupFilters } : {};

      const pipeline = [
        { $match: preMatch },
        {
          $lookup: {
            from: "accounts",
            localField: "accountId",
            foreignField: "_id",
            as: "account",
          },
        },
        { $unwind: { path: "$account", preserveNullAndEmptyArrays: true } },
        ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
        { $sort: { deletedAt: -1 } },
        {
          $facet: {
            metadata: [{ $count: "total" }],
            data: [{ $skip: page * pageSize }, { $limit: pageSize }],
          },
        },
      ];

      const result = await Order.aggregate(pipeline);
      const total =
        result[0].metadata.length > 0 ? result[0].metadata[0].total : 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác đơn hàng`, req.user?._id, {
        error: err.message,
      });
    }
  }
);

/**
 * @route   GET /api/orders/:id
 * @desc    Xem chi tiết đơn hàng
 * @access  Phụ thuộc permission "read" của resource "orders"
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id)
        .populate("accountId", "username email firstName lastName")
        .lean();

      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      const details = await OrderDetail.find({ orderId: order._id })
        .populate("bookId", "title price coverImageUrl")
        .lean();

      order.orderDetails = details.map((d) => ({
        _id: d._id,
        orderId: d.orderId.toString(),
        bookId: d.bookId._id.toString(),
        quantity: d.quantity,
        price: d.price,
        book: d.bookId,
      }));

      // Nếu không có quyền admin_panel read, chỉ xem đơn của họ
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId._id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền truy cập đơn hàng này",
        });
      }

      res.status(200).json({ success: true, data: order });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xem chi tiết đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

/**
 * @route   POST /api/orders
 * @desc    Tạo đơn hàng
 * @access  Phụ thuộc permission "create" của resource "orders"
 */
router.post(
  "/",
  verifyToken,
  checkPermission("orders", "create"),
  async (req, res) => {
    try {
      const {
        accountId,
        totalAmount,
        status,
        paymentMethod,
        shippingAddress,
        orderDetails,
      } = req.body;

      // Nếu có quyền admin_panel read, cho phép chỉ định accountId; ngược lại dùng _id của user
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      const userId = hasAdminAccess ? accountId : req.user._id;

      // Kiểm tra nếu userId được yêu cầu nhưng không có quyền admin
      if (
        !hasAdminAccess &&
        accountId &&
        accountId !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền tạo đơn hàng cho tài khoản khác",
        });
      }

      // Sử dụng transaction để đảm bảo tính nhất quán
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        // 1. Kiểm tra số lượng tồn kho và chuẩn bị dữ liệu
        const bookUpdates = [];

        for (const detail of orderDetails || []) {
          const book = await Book.findById(detail.bookId).session(session);

          if (!book) {
            throw new Error(`Không tìm thấy sách với ID: ${detail.bookId}`);
          }

          if (book.quantity < detail.quantity) {
            throw new Error(
              `Sách "${book.title}" chỉ còn ${book.quantity} cuốn, không đủ để đặt ${detail.quantity} cuốn`
            );
          }

          bookUpdates.push({
            bookId: detail.bookId,
            quantity: detail.quantity,
          });
        }

        // 2. Tạo order
        const newOrder = new Order({
          accountId: userId,
          totalAmount,
          status: status || "PENDING",
          paymentMethod: paymentMethod || "CASH",
          shippingAddress,
        });
        await newOrder.save({ session });

        // 3. Tạo order details và cập nhật số lượng tồn kho
        if (orderDetails?.length > 0) {
          const detailsToInsert = orderDetails.map((item) => ({
            orderId: newOrder._id,
            bookId: item.bookId,
            quantity: item.quantity,
            price: item.price,
          }));
          await OrderDetail.insertMany(detailsToInsert, { session });

          // Giảm số lượng tồn kho và tăng số lượng đã bán
          for (const update of bookUpdates) {
            await Book.findByIdAndUpdate(
              update.bookId,
              {
                $inc: {
                  quantity: -update.quantity,
                  soldCount: update.quantity,
                },
              },
              { session }
            );
          }
        }

        // 4. Xóa cart items của user
        const userCart = await Cart.findOne({ accountId: userId }).session(
          session
        );
        if (userCart) {
          await CartItem.deleteMany({ cartId: userCart._id }).session(session);
        }

        // Commit transaction
        await session.commitTransaction();
        session.endSession();

        if (global.io) {
          // Danh sách các Role cần nhận thông báo đơn hàng mới
          // Bạn có thể thêm bất kỳ role nào vào đây (ví dụ: 'SHIPPER', 'MANAGER')
          const recipientRoles = ["ADMIN", "MANAGER", "SHIPPER"];

          recipientRoles.forEach((roleName) => {
            global.io.to(roleName).emit("notification", {
              title: "Đơn hàng mới!",
              message: `Đơn hàng mới #${newOrder._id
                .toString()
                .slice(-6)
                .toUpperCase()} trị giá ${newOrder.totalAmount?.toLocaleString()}đ`,
              type: "NEW_ORDER",
              orderId: newOrder._id,
              createdAt: new Date(),
            });
          });

          console.log("Đã bắn thông báo socket tới các roles:", recipientRoles);
        }

        res.status(201).json({
          success: true,
          message: "Tạo đơn hàng thành công",
          data: newOrder,
        });
        await logService.info(
          `User ${req.user.username} tạo đơn hàng ${newOrder._id}`,
          req.user._id,
          { payload: req.body }
        );
      } catch (err) {
        // Rollback transaction nếu có lỗi
        await session.abortTransaction();
        session.endSession();
        throw err;
      }
    } catch (err) {
      res.status(400).json({
        success: false,
        message: err.message || "Không thể tạo đơn hàng",
        error: err.message,
      });
      await logService.error(
        `Lỗi khi User ${req.user?.username} tạo đơn hàng`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PUT /api/orders/:id
 * @desc    Cập nhật đơn hàng
 * @access  Phụ thuộc permission "update" của resource "orders"
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("orders", "update"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      // Nếu không có quyền admin_panel read, chỉ cập nhật đơn của họ
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền cập nhật đơn hàng này",
        });
      }

      // Cập nhật các field cơ bản
      order.totalAmount = req.body.totalAmount ?? order.totalAmount;
      order.status = req.body.status ?? order.status;
      order.paymentMethod = req.body.paymentMethod ?? order.paymentMethod;
      order.shippingAddress = req.body.shippingAddress ?? order.shippingAddress;

      // ---- Xử lý orderDetails ----
      if (req.body.orderDetails && Array.isArray(req.body.orderDetails)) {
        for (const d of req.body.orderDetails) {
          if (!d._id) {
            // Item mới thì push vào
            order.orderDetails.push({
              orderId: order._id,
              bookId: d.bookId,
              quantity: d.quantity,
              price: d.price,
            });
          } else {
            // Item cũ thì update
            const existing = order.orderDetails.id(d._id);
            if (existing) {
              existing.bookId = d.bookId ?? existing.bookId;
              existing.quantity = d.quantity ?? existing.quantity;
              existing.price = d.price ?? existing.price;
            }
          }
        }
      }

      await order.save();

      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: order,
      });
      await logService.info(
        `User ${req.user.username} cập nhật đơn hàng ${req.params.id}`,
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
        `Lỗi khi User ${req.user?.username} cập nhật đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message, payload: req.body }
      );
    }
  }
);

/**
 * @route   PATCH /api/orders/restore/:id
 * @desc    Khôi phục đơn hàng
 */
router.patch("/restore/:id", verifyToken, async (req, res) => {
  try {
    // Check quyền (Admin hoặc Manager mới được khôi phục đơn)
    const canRestore =
      req.user.role.name === "ADMIN" ||
      req.user.role.permissions.some(
        (p) => p.resource === "orders" && p.update
      );

    if (!canRestore) {
      return res
        .status(403)
        .json({ success: false, message: "Không đủ quyền khôi phục đơn hàng" });
    }

    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, isDeleted: true },
      { isDeleted: false, deletedAt: null },
      { new: true }
    );

    if (!order)
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy đơn trong thùng rác",
      });

    res.json({ success: true, message: "Đã khôi phục đơn hàng", data: order });
    await logService.info(
      `User ${req.user.username} khôi phục đơn hàng ${order._id}`,
      req.user._id
    );
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * @route   DELETE /api/orders/:id
 * @desc    Xóa đơn hàng (Nếu chưa xóa -> vào thùng rác. Nếu đã trong thùng rác -> xóa vĩnh viễn)
 * @access  Phụ thuộc permission "delete"
 */
router.delete(
  "/:id",
  verifyToken,
  checkPermission("orders", "delete"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      // --- Kiểm tra quyền sở hữu (Owner vs Admin) ---
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          success: false,
          message: "Không đủ quyền xóa đơn hàng này",
        });
      }

      // --- LOGIC XÓA (2 NẤC) ---

      // TRƯỜNG HỢP 1: ĐANG Ở TRẠNG THÁI BÌNH THƯỜNG -> SOFT DELETE (VÀO THÙNG RÁC)
      if (!order.isDeleted) {
        order.isDeleted = true;
        order.deletedAt = new Date();
        await order.save();

        await logService.info(
          `User ${req.user.username} chuyển đơn hàng ${req.params.id} vào thùng rác`,
          req.user._id
        );

        return res.status(200).json({
          success: true,
          message: "Đã chuyển đơn hàng vào thùng rác",
          data: { isDeleted: true, deletedAt: order.deletedAt },
        });
      }

      // TRƯỜNG HỢP 2: ĐANG Ở TRONG THÙNG RÁC -> HARD DELETE (XÓA VĨNH VIỄN)
      // Chỉ Admin hoặc Manager mới được phép xóa vĩnh viễn (tùy logic của bạn, ở đây mình để logic cũ)

      await Order.findByIdAndDelete(req.params.id);
      await OrderDetail.deleteMany({ orderId: req.params.id });

      await logService.warn(
        `User ${req.user.username} xóa vĩnh viễn đơn hàng ${req.params.id}`,
        req.user._id
      );

      return res
        .status(200)
        .json({ success: true, message: "Đã xóa vĩnh viễn đơn hàng" });
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi User ${req.user?.username} xóa đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.message }
      );
    }
  }
);

export default router;
