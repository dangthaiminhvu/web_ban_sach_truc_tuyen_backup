import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import OrderDetail from "../models/OrderDetail.js";
import AccountVoucher from "../models/AccountVoucher.js";
import Voucher from "../models/Voucher.js";
import ShippingMethod from "../models/ShippingMethod.js";
import Book from "../models/Book.js";
import CartItem from "../models/CartItem.js";
import Cart from "../models/Cart.js";
import logService from "../services/logService.js";
import verifyToken from "../middlewares/verifyToken.js";
import checkPermission from "../middlewares/checkPermission.js";
import checkVerified from "../middlewares/checkVerified.js";

const router = express.Router();

/**
 * @route   GET /api/orders
 * @desc    Lấy danh sách đơn hàng (admin thấy hết, user chỉ thấy của mình)
 * @access  Protected + permission-based
 */
router.get("/", verifyToken, async (req, res) => {
  try {
    const {
      isMine,

      search,
      status,
      paymentMethod,
      shippingAddress,
      accountName,
      minOrderDate,
      maxOrderDate,
      minTotalAmount,
      maxTotalAmount,
      voucherCode,

      minSubTotal,
      maxSubTotal,
      minDiscount,
      maxDiscount,
      minShippingFee,
      maxShippingFee,
      shippingMethodId,
      receiverName,
      receiverPhone,
    } = req.query;

    const page = parseInt(req.query.page) || 0;
    const pageSize = parseInt(req.query.pageSize) || 10;

    // 1. Kiểm tra quyền Admin (Staff)
    const isStaff = req.user.role.permissions.some(
      (p) => p.resource === "admin_panel" && p.read
    );

    const preLookupFilters = [];
    preLookupFilters.push({ isDeleted: { $ne: true } });

    // 2. LOGIC QUYẾT ĐỊNH:
    // Nếu (người dùng gửi isMine="true") HOẶC (người đó KHÔNG PHẢI staff)
    // Thì ép lọc theo accountId của chính họ.
    if (isMine === "true" || !isStaff) {
      preLookupFilters.push({
        accountId: new mongoose.Types.ObjectId(req.user._id),
      });
      console.log(
        `--- Đang lấy đơn hàng cá nhân cho: ${req.user.username} ---`
      );
    } else {
      console.log(
        `--- Admin ${req.user.username} đang xem TOÀN BỘ đơn hàng ---`
      );
    }

    if (search) {
      preLookupFilters.push({
        $or: [
          { shippingAddress: { $regex: search, $options: "i" } },
          { status: { $regex: search, $options: "i" } },
          { paymentMethod: { $regex: search, $options: "i" } },
          { receiverName: { $regex: search, $options: "i" } },
          { receiverPhone: { $regex: search, $options: "i" } },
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
    if (shippingMethodId) {
      preLookupFilters.push({
        shippingMethodId: new mongoose.Types.ObjectId(shippingMethodId),
      });
    }
    if (receiverName) {
      preLookupFilters.push({
        receiverName: { $regex: receiverName, $options: "i" },
      });
    }
    if (receiverPhone) {
      preLookupFilters.push({
        receiverPhone: { $regex: receiverPhone, $options: "i" },
      });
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
    addRange("subTotal", minSubTotal, maxSubTotal);
    addRange("discountAmount", minDiscount, maxDiscount);
    addRange("shippingFee", minShippingFee, maxShippingFee);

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

    if (voucherCode) {
      postLookupFilters.push({
        "voucher.code": { $regex: voucherCode, $options: "i" },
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
      {
        $lookup: {
          from: "vouchers",
          localField: "voucherId",
          foreignField: "_id",
          as: "voucher",
        },
      },
      { $unwind: { path: "$voucher", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "shippingmethods", // Tên collection trong DB (thường là số nhiều, viết thường)
          localField: "shippingMethodId",
          foreignField: "_id",
          as: "shippingMethod",
        },
      },
      {
        $unwind: { path: "$shippingMethod", preserveNullAndEmptyArrays: true },
      },
      {
        $lookup: {
          from: "orderdetails",
          localField: "_id",
          foreignField: "orderId",
          as: "orderDetails",
          // Không cần populate book nữa nếu đã có snapshot, nhưng giữ lại để lấy thông tin phụ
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
      ...(Object.keys(postMatch).length > 0 ? [{ $match: postMatch }] : []),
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
      error: err.stack,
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
        voucherCode,
        minSubTotal,
        maxSubTotal,
        minDiscount,
        maxDiscount,
        minShippingFee,
        maxShippingFee,
        shippingMethodId,
        receiverName,
        receiverPhone,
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
            { receiverName: { $regex: search, $options: "i" } },
            { receiverPhone: { $regex: search, $options: "i" } },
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
      if (shippingMethodId) {
        preLookupFilters.push({
          shippingMethodId: new mongoose.Types.ObjectId(shippingMethodId),
        });
      }
      if (receiverName) {
        preLookupFilters.push({
          receiverName: { $regex: receiverName, $options: "i" },
        });
      }
      if (receiverPhone) {
        preLookupFilters.push({
          receiverPhone: { $regex: receiverPhone, $options: "i" },
        });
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
      addRange("subTotal", minSubTotal, maxSubTotal);
      addRange("discountAmount", minDiscount, maxDiscount);
      addRange("shippingFee", minShippingFee, maxShippingFee);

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

      if (voucherCode) {
        postLookupFilters.push({
          "voucher.code": { $regex: voucherCode, $options: "i" },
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
        {
          $lookup: {
            from: "vouchers",
            localField: "voucherId",
            foreignField: "_id",
            as: "voucher",
          },
        },
        { $unwind: { path: "$voucher", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "shippingmethods",
            localField: "shippingMethodId",
            foreignField: "_id",
            as: "shippingMethod",
          },
        },
        {
          $unwind: {
            path: "$shippingMethod",
            preserveNullAndEmptyArrays: true,
          },
        },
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
            ],
          },
        },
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
      const total = result[0]?.metadata[0]?.total || 0;

      res.status(200).json({
        success: true,
        totalCount: total,
        data: result[0].data,
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
      await logService.error(`Lỗi khi xem thùng rác đơn hàng`, req.user?._id, {
        error: err.stack,
      });
    }
  }
);

/**
 * @route   GET /api/orders/:id
 * @desc    Xem chi tiết đơn hàng
 */
router.get(
  "/:id",
  verifyToken,
  checkPermission("orders", "read"),
  async (req, res) => {
    try {
      const order = await Order.findById(req.params.id)
        .populate("accountId", "username email firstName lastName")
        .populate("shippingMethodId", "name price estimatedDeliveryTime")
        .lean();

      if (!order)
        return res
          .status(404)
          .json({ success: false, message: "Không tìm thấy đơn hàng" });

      const details = await OrderDetail.find({ orderId: order._id })
        .populate("bookId", "title price coverImageUrl") // Vẫn populate để xem link động
        .lean();

      order.orderDetails = details.map((d) => ({
        _id: d._id,
        orderId: d.orderId.toString(),
        bookId: d.bookId ? d.bookId._id.toString() : null,
        quantity: d.quantity,
        price: d.price,
        productTitle: d.productTitle || d.bookId?.title,
        productImage: d.productImage || d.bookId?.coverImageUrl,
        book: d.bookId, // Giữ lại object book cho frontend nếu cần
      }));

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
        { error: err.stack }
      );
    }
  }
);

/**
 * @route   POST /api/orders
 * @desc    Tạo đơn hàng (Có tính toán Voucher + Trừ kho + Cập nhật lượt dùng Voucher)
 */
router.post(
  "/",
  verifyToken,
  checkVerified,
  checkPermission("orders", "create"),
  async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const {
        accountId,
        status,
        paymentMethod,
        shippingAddress,
        orderDetails,
        accountVoucherId, // <--- ID của bản ghi trong bảng AccountVoucher (Voucher người dùng đã lưu)
        receiverName,
        receiverPhone,
        fromCart,
        shippingMethodId,
        note,
      } = req.body;

      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      const userId = hasAdminAccess ? accountId : req.user._id;

      if (
        !hasAdminAccess &&
        accountId &&
        accountId !== req.user._id.toString()
      ) {
        throw new Error("Không đủ quyền tạo đơn hàng cho tài khoản khác");
      }

      // 1. TÍNH TOÁN SUBTOTAL (TỔNG TIỀN HÀNG) TỪ DB
      let calculatedSubTotal = 0;
      const bookUpdates = [];
      const detailsToInsert = [];

      for (const detail of orderDetails || []) {
        const book = await Book.findById(detail.bookId).session(session);
        if (!book)
          throw new Error(`Không tìm thấy sách với ID: ${detail.bookId}`);

        if (book.quantity < detail.quantity) {
          throw new Error(
            `Sách "${book.title}" không đủ hàng (Còn: ${book.quantity})`
          );
        }

        const lineTotal = book.price * detail.quantity; // Lấy giá từ DB
        calculatedSubTotal += lineTotal;

        bookUpdates.push({ bookId: detail.bookId, quantity: detail.quantity });
        detailsToInsert.push({
          bookId: detail.bookId,
          quantity: detail.quantity,
          price: book.price,
          productTitle: book.title,
          productImage: book.coverImageUrl,
        });
      }

      // --- 1.2. TÍNH PHÍ VẬN CHUYỂN ---
      let shippingFee = 0;
      if (shippingMethodId) {
        const method = await ShippingMethod.findById(shippingMethodId).session(
          session
        );
        if (!method) throw new Error("Phương thức vận chuyển không hợp lệ");
        shippingFee = method.price;

        // Logic Freeship tự động (Ví dụ: Đơn hàng >= 500k thì phí ship = 0)
        if (calculatedSubTotal >= 500000) {
          shippingFee = 0;
        }
      }

      // 2. XỬ LÝ VOUCHER
      let discountAmount = 0;
      let usedVoucherId = null;

      if (accountVoucherId) {
        // 2.1. Tìm voucher trong ví của user
        const accountVoucher = await AccountVoucher.findOne({
          _id: accountVoucherId,
          accountId: userId,
        })
          .populate("voucherId")
          .session(session);

        if (!accountVoucher) throw new Error("Mã giảm giá không hợp lệ");

        const voucherRule = accountVoucher.voucherId;

        // 2.2. Kiểm tra điều kiện (Validate)
        if (accountVoucher.isUsedUp)
          throw new Error("Bạn đã dùng hết lượt mã giảm giá này");
        if (voucherRule.status !== "ACTIVE" || !voucherRule.isActive)
          throw new Error("Khuyến mãi này hiện không khả dụng");
        if (voucherRule.endDate && new Date() > new Date(voucherRule.endDate))
          throw new Error("Mã giảm giá đã hết hạn");
        if (calculatedSubTotal < voucherRule.minOrderAmount) {
          throw new Error(
            `Đơn hàng phải từ ${voucherRule.minOrderAmount.toLocaleString()}đ để dùng mã này`
          );
        }

        // 2.3. Tính toán số tiền giảm
        if (voucherRule.discountType === "PERCENTAGE") {
          discountAmount =
            (calculatedSubTotal * voucherRule.discountValue) / 100;
          discountAmount = Math.round(discountAmount);
          if (
            voucherRule.maxDiscount &&
            discountAmount > voucherRule.maxDiscount
          ) {
            discountAmount = voucherRule.maxDiscount;
          }
        } else {
          discountAmount = voucherRule.discountValue;
        }

        if (discountAmount > calculatedSubTotal)
          discountAmount = calculatedSubTotal;
        usedVoucherId = voucherRule._id;

        // 2.4. CẬP NHẬT ATOMIC (Trừ lượt dùng)
        const originalVoucher = await Voucher.findOneAndUpdate(
          {
            _id: voucherRule._id,
            quantity: { $gt: 0 },
            status: "ACTIVE",
            isActive: true,
          },
          { $inc: { quantity: -1, usedCount: 1 } },
          { session, new: true }
        );
        if (!originalVoucher)
          throw new Error("Mã giảm giá đã hết lượt sử dụng trên hệ thống");

        const updatedAV = await AccountVoucher.findOneAndUpdate(
          {
            _id: accountVoucherId,
            accountId: userId,
            usedCount: { $lt: voucherRule.usageLimit },
          },
          { $inc: { usedCount: 1 } },
          { session, new: true }
        );
        if (!updatedAV)
          throw new Error("Bạn đã đạt giới hạn sử dụng cá nhân cho mã này");

        if (updatedAV.usedCount >= voucherRule.usageLimit) {
          updatedAV.isUsedUp = true;
          await updatedAV.save({ session });
        }
      }

      // 2.5. TÍNH TỔNG TIỀN CUỐI CÙNG
      const finalTotalAmount = Math.round(
        Math.max(0, calculatedSubTotal - discountAmount + shippingFee)
      );

      // 3. TẠO ORDER
      const newOrder = new Order({
        accountId: userId,
        subTotal: calculatedSubTotal,
        discountAmount: discountAmount,
        totalAmount: finalTotalAmount,
        voucherId: usedVoucherId,
        status: status || "PENDING",
        paymentMethod: paymentMethod || "CASH",
        shippingAddress,
        shippingFee: shippingFee,
        shippingMethodId: shippingMethodId,
        receiverName:
          receiverName ||
          (req.user.firstName
            ? `${req.user.firstName} ${req.user.lastName}`
            : req.user.username),
        receiverPhone: receiverPhone || req.user.phone,
        note: note,
      });
      await newOrder.save({ session });

      // 4. LƯU ORDER DETAILS & TRỪ KHO
      if (detailsToInsert.length > 0) {
        detailsToInsert.forEach((d) => (d.orderId = newOrder._id));
        await OrderDetail.insertMany(detailsToInsert, { session });

        for (const update of bookUpdates) {
          await Book.findByIdAndUpdate(
            update.bookId,
            {
              $inc: { quantity: -update.quantity, soldCount: update.quantity },
            },
            { session }
          );
        }
      }

      // 5. XỬ LÝ CART
      // Logic:
      // - Nếu có tham số fromCart gửi lên: Tin tưởng tuyệt đối tham số đó.
      // - Nếu không gửi fromCart:
      //    + Nếu tự mua (User == AccountId) -> Mặc định là từ Cart -> Xóa.
      //    + Nếu Admin mua hộ (User != AccountId) -> Mặc định là đơn ngoài -> KHÔNG xóa.
      let shouldClearCart =
        typeof fromCart === "boolean"
          ? fromCart
          : req.user._id.toString() === userId.toString();

      if (shouldClearCart) {
        const userCart = await Cart.findOne({ accountId: userId }).session(
          session
        );
        if (userCart) {
          await CartItem.deleteMany({ cartId: userCart._id }).session(session);
        }
      }

      await session.commitTransaction();
      session.endSession();

      // 6. SOCKET NOTIFICATION
      console.log("--- BẮT ĐẦU KIỂM TRA SOCKET ---");
      console.log("Biến global.io có tồn tại không?", !!global.io);

      if (global.io) {
        const recipientRoles = ["ADMIN", "MANAGER", "SHIPPER"];
        recipientRoles.forEach((roleName) => {
          global.io.to(roleName).emit("notification", {
            title: "Đơn hàng mới!",
            message: `Đơn hàng #${newOrder._id
              .toString()
              .slice(-6)
              .toUpperCase()} - Trị giá: ${finalTotalAmount.toLocaleString()}đ`,
            type: "NEW_ORDER",
            orderId: newOrder._id,
            createdAt: new Date(),
          });
        });
      } else {
        console.error(
          "LỖI: global.io bị undefined. Kiểm tra file khởi tạo server!"
        );
      }

      res.status(201).json({
        success: true,
        message: "Tạo đơn hàng thành công",
        data: newOrder,
      });

      await logService.info(
        `User ${req.user.username} tạo đơn hàng ${newOrder._id}`,
        req.user._id,
        { total: finalTotalAmount, discount: discountAmount }
      );
    } catch (err) {
      if (session.inTransaction()) await session.abortTransaction();
      session.endSession();
      res.status(400).json({
        success: false,
        message: err.message || "Không thể tạo đơn hàng",
      });
      await logService.error(`Lỗi tạo đơn hàng`, req.user?._id, {
        error: err.stack,
      });
    }
  }
);

/**
 * @route   PUT /api/orders/:id
 * @desc    Cập nhật thông tin đơn hàng (Có cập nhật tồn kho khi sửa số lượng)
 * @access  Phụ thuộc permission "update" của resource "orders"
 */
router.put(
  "/:id",
  verifyToken,
  checkPermission("orders", "update"),
  async (req, res) => {
    // 1. Khởi tạo Transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // 2. Lấy đơn hàng hiện tại
      const order = await Order.findById(req.params.id).session(session);
      if (!order) {
        throw new Error("Không tìm thấy đơn hàng");
      }

      // Check quyền (như cũ)
      const hasAdminAccess =
        req.user.role.permissions.find((p) => p.resource === "admin_panel")
          ?.read || false;

      if (
        !hasAdminAccess &&
        order.accountId.toString() !== req.user._id.toString()
      ) {
        throw new Error("Không đủ quyền cập nhật đơn hàng này");
      }

      // 3. CHẶN sửa Status ở route này
      if (req.body.status && req.body.status !== order.status) {
        throw new Error("Vui lòng dùng chức năng cập nhật trạng thái riêng.");
      }

      // 4. Cập nhật thông tin cơ bản
      order.totalAmount = req.body.totalAmount ?? order.totalAmount;
      order.paymentMethod = req.body.paymentMethod ?? order.paymentMethod;
      order.shippingAddress = req.body.shippingAddress ?? order.shippingAddress;
      order.receiverName = req.body.receiverName ?? order.receiverName;
      order.receiverPhone = req.body.receiverPhone ?? order.receiverPhone;
      if (req.body.shippingMethodId) {
        order.shippingMethodId = req.body.shippingMethodId;
      }
      if (req.body.shippingFee !== undefined) {
        order.shippingFee = req.body.shippingFee;
      }

      // 5. XỬ LÝ ORDER DETAILS & ĐỒNG BỘ KHO (Phần quan trọng nhất)
      if (req.body.orderDetails && Array.isArray(req.body.orderDetails)) {
        const CAN_EDIT_STOCK = [
          "PENDING",
          "PAID",
          "SHIPPED",
          "COMPLETED",
        ].includes(order.status);

        // Lấy danh sách item hiện tại trong DB
        const currentDetails = await OrderDetail.find({
          orderId: order._id,
        }).session(session);

        // Tạo Set các ID gửi lên để tra cứu cho nhanh
        const incomingIds = new Set(
          req.body.orderDetails.map((i) => i._id).filter((id) => id)
        );

        // === A. XỬ LÝ XÓA (Delete Missing Items) ===
        // Item nào có trong DB mà không có trong danh sách gửi lên -> XÓA
        const itemsToDelete = currentDetails.filter(
          (item) => !incomingIds.has(item._id.toString())
        );

        for (const item of itemsToDelete) {
          // Hoàn lại kho nếu đơn hàng đang giữ kho
          if (CAN_EDIT_STOCK) {
            await Book.findByIdAndUpdate(
              item.bookId,
              { $inc: { quantity: item.quantity, soldCount: -item.quantity } },
              { session }
            );
          }
          // Xóa bản ghi OrderDetail
          await OrderDetail.findByIdAndDelete(item._id).session(session);
        }

        // === B. XỬ LÝ THÊM MỚI & CẬP NHẬT ===
        for (const inputItem of req.body.orderDetails) {
          // B1. THÊM MỚI (Không có _id)
          if (!inputItem._id) {
            const book = await Book.findById(inputItem.bookId).session(session);
            if (!book)
              throw new Error(`Sách ID ${inputItem.bookId} không tồn tại`);

            if (CAN_EDIT_STOCK) {
              if (book.quantity < inputItem.quantity) {
                throw new Error(
                  `Sách "${book.title}" không đủ hàng (Còn: ${book.quantity})`
                );
              }
              // Trừ kho
              book.quantity -= inputItem.quantity;
              book.soldCount += inputItem.quantity;
              await book.save({ session });
            }

            // Tạo OrderDetail mới với đầy đủ snapshot
            const newDetail = new OrderDetail({
              orderId: order._id,
              bookId: inputItem.bookId,
              quantity: inputItem.quantity,
              price: inputItem.price,
              productTitle: book.title,
              productImage: book.coverImageUrl,
            });
            await newDetail.save({ session });
          }
          // B2. CẬP NHẬT (Có _id)
          else {
            const existingItem = currentDetails.find(
              (d) => d._id.toString() === inputItem._id
            );
            if (!existingItem) continue;

            // Nếu thay đổi số lượng
            if (
              inputItem.quantity !== undefined &&
              inputItem.quantity !== existingItem.quantity
            ) {
              const diff = inputItem.quantity - existingItem.quantity;

              if (CAN_EDIT_STOCK && diff !== 0) {
                const book = await Book.findById(existingItem.bookId).session(
                  session
                );

                if (diff > 0 && book.quantity < diff) {
                  throw new Error(
                    `Sách "${book.title}" không đủ hàng để thêm ${diff} cuốn`
                  );
                }

                book.quantity -= diff;
                book.soldCount += diff;
                await book.save({ session });
              }
              existingItem.quantity = inputItem.quantity;
            }

            if (inputItem.price !== undefined)
              existingItem.price = inputItem.price;

            await existingItem.save({ session });
          }
        }
      }

      await order.save({ session });

      await session.commitTransaction();
      session.endSession();

      // PHÁT TÍN HIỆU REALTIME CHO DASHBOARD
      if (global.io) {
        global.io.emit("order_status_updated", {
          orderId: order._id,
          newStatus: newStatus,
        });
      }

      res.json({
        success: true,
        message: `Đã cập nhật sang ${newStatus}`,
        order,
      });

      // Commit Transaction
      await session.commitTransaction();
      session.endSession();

      res.status(200).json({
        success: true,
        message: "Cập nhật thành công",
        data: order,
      });

      // Log action
      await logService.info(
        `User ${req.user.username} cập nhật đơn hàng ${req.params.id}`,
        req.user._id,
        { payload: req.body }
      );
    } catch (err) {
      // Rollback nếu có lỗi
      await session.abortTransaction();
      session.endSession();

      res.status(400).json({
        success: false,
        message: err.message, // Trả về message lỗi cụ thể (ví dụ: Không đủ hàng)
      });

      await logService.error(
        `Lỗi update đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

/**
 * @route   PUT /api/orders/:id/status
 * @desc    Chuyên dùng để đổi trạng thái và xử lý kho (Hoàn hàng nếu hủy)
 */
router.put(
  "/:id/status",
  verifyToken,
  checkVerified,
  checkPermission("orders", "update"),
  async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const { status: newStatus } = req.body;
      const orderId = req.params.id;

      const order = await Order.findById(orderId).session(session);
      if (!order) throw new Error("Không tìm thấy đơn hàng");

      const oldStatus = order.status;
      if (oldStatus === newStatus) {
        await session.abortTransaction();
        return res.json({
          success: true,
          message: "Trạng thái không đổi",
          order,
        });
      }

      // Logic nhóm trạng thái
      // Những trạng thái coi là "đang giữ hàng"
      const HOLDING_STOCK = ["PENDING", "PAID", "SHIPPED", "COMPLETED"];
      // Trạng thái trả hàng
      const RETURN_STOCK = ["CANCELED"];

      const isCanceling =
        HOLDING_STOCK.includes(oldStatus) && RETURN_STOCK.includes(newStatus);
      const isReOpening =
        RETURN_STOCK.includes(oldStatus) && HOLDING_STOCK.includes(newStatus);

      const orderDetails = await OrderDetail.find({
        orderId: order._id,
      }).session(session);

      // --- CASE 1: HỦY ĐƠN (Đang giữ hàng -> Hủy) ---
      // => HOÀN LẠI KHO
      if (isCanceling) {
        for (const item of orderDetails) {
          await Book.findByIdAndUpdate(
            item.bookId,
            {
              $inc: { quantity: item.quantity, soldCount: -item.quantity },
            },
            { session }
          );
        }
      }

      // --- LOGIC HOÀN VOUCHER CHUNG ---
      // Bất kể từ trạng thái nào, miễn là chuyển sang CANCELED thì phải hoàn voucher
      if (newStatus === "CANCELED" && order.status !== "CANCELED") {
        if (order.voucherId) {
          const accountVoucher = await AccountVoucher.findOne({
            accountId: order.accountId,
            voucherId: order.voucherId,
          }).session(session);

          if (accountVoucher && accountVoucher.usedCount > 0) {
            accountVoucher.usedCount -= 1;
            accountVoucher.isUsedUp = false;
            await accountVoucher.save({ session });

            // --- Hoàn lại số lượng cho Voucher gốc toàn sàn ---
            await Voucher.findByIdAndUpdate(
              order.voucherId,
              { $inc: { quantity: 1, usedCount: -1 } },
              { session }
            );
          }
        }
      }

      // --- CASE 2: KHÔI PHỤC ĐƠN HỦY (Đã hủy -> Mở lại/Pending) ---
      // => TRỪ LẠI KHO (Cần check xem còn đủ hàng không)
      else if (isReOpening) {
        for (const item of orderDetails) {
          const book = await Book.findById(item.bookId).session(session);
          if (!book || book.quantity < item.quantity) {
            throw new Error(
              `Sách "${book?.title}" không đủ hàng để khôi phục đơn`
            );
          }
          book.quantity -= item.quantity;
          book.soldCount += item.quantity;
          await book.save({ session });
        }
      }

      // --- LOGIC TRỪ LẠI VOUCHER KHI KHÔI PHỤC ĐƠN ---
      if (isReOpening && order.voucherId) {
        const accountVoucher = await AccountVoucher.findOne({
          accountId: order.accountId,
          voucherId: order.voucherId,
        }).session(session);

        if (accountVoucher) {
          // 1. Kiểm tra xem user còn lượt dùng cá nhân không
          if (accountVoucher.isUsedUp) {
            throw new Error(
              "Voucher của đơn này đã hết lượt dùng cá nhân, không thể khôi phục."
            );
          }

          // 2. Cập nhật ATOMIC: Trừ số lượng ở Voucher gốc toàn sàn
          const originalV = await Voucher.findOneAndUpdate(
            { _id: order.voucherId, quantity: { $gt: 0 }, status: "ACTIVE" },
            { $inc: { quantity: -1, usedCount: 1 } },
            { session, new: true }
          );

          if (!originalV) {
            throw new Error(
              "Mã giảm giá này đã hết lượt sử dụng trên toàn hệ thống, không thể khôi phục đơn."
            );
          }

          // 3. Cập nhật lượt dùng trong ví của User
          accountVoucher.usedCount += 1;
          if (accountVoucher.usedCount >= originalV.usageLimit) {
            accountVoucher.isUsedUp = true;
          }
          await accountVoucher.save({ session });
        }
      }

      // --- CASE 3: PENDING -> SHIPPED / PAID ---
      // => KHÔNG LÀM GÌ CẢ (Vì lúc tạo đơn POST đã trừ kho rồi)

      // Cập nhật trạng thái
      order.status = newStatus;
      await order.save({ session });

      await session.commitTransaction();
      session.endSession();

      res.json({
        success: true,
        message: `Đã cập nhật sang ${newStatus}`,
        order,
      });

      // Log
      await logService.info(
        `User ${req.user.username} đổi trạng thái đơn ${order._id} sang ${newStatus}`,
        req.user._id
      );
    } catch (err) {
      await session.abortTransaction();
      session.endSession();
      res.status(400).json({ success: false, message: err.message });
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
 * @desc    Xóa đơn hàng (CHỈ CÓ XÓA MỀM)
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

      // --- Kiểm tra quyền sở hữu ---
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

      // --- LOGIC XÓA (CHỈ CHO PHÉP XÓA MỀM) ---
      if (order.isDeleted) {
        // Nếu đã xóa mềm rồi thì báo lỗi hoặc thông báo
        return res.status(400).json({
          success: false,
          message: "Đơn hàng này đã nằm trong thùng rác rồi.",
        });
      }

      // Thực hiện Xóa Mềm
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
    } catch (err) {
      res
        .status(500)
        .json({ success: false, message: "Lỗi server", error: err.message });
      await logService.error(
        `Lỗi khi xóa đơn hàng ${req.params.id}`,
        req.user?._id,
        { error: err.stack }
      );
    }
  }
);

export default router;
