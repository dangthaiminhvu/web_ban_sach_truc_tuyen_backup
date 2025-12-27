import express from "express";
import Order from "../models/Order.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 1. API: SePay gọi vào đây để báo tiền về (Webhook)
router.post("/sepay-webhook", async (req, res) => {
  try {
    // 1. Ánh xạ đúng tên trường từ payload thực tế của SePay
    const { content, transferAmount, id } = req.body;

    console.log(`Nhận Webhook từ SePay - Mã GD: ${id} - Nội dung: ${content}`);

    // 2. Regex lấy chính xác 24 ký tự Hex sau chữ DH (Để khớp với MongoDB ObjectId)
    const match = content.match(/DH([a-fA-F0-9]{24})/);

    if (match && match[1]) {
      const orderId = match[1];
      const order = await Order.findById(orderId);

      if (order) {
        const receivedAmount = parseFloat(transferAmount);

        // Luôn lưu lịch sử giao dịch
        await Transaction.create({
          orderId: order._id,
          amount: receivedAmount,
          content: content,
          transactionReference: id.toString(), // SePay gửi id dạng số, cần chuyển string
        });

        // 3. Kiểm tra số tiền và trạng thái (Sử dụng order.totalAmount từ DB)
        if (order.status === "PENDING" && receivedAmount >= order.totalAmount) {
          order.status = "PAID";
          order.paymentMethod = "BANK_TRANSFER";
          await order.save();
          console.log(`Xác nhận thanh toán thành công cho đơn: ${orderId}`);
        } else {
          console.log(
            `Đơn hàng ${orderId}: Số tiền không khớp hoặc trạng thái không phải PENDING`
          );
        }
      } else {
        console.log(`Không tìm thấy đơn hàng với ID: ${orderId}`);
      }
    } else {
      console.log(`Nội dung chuyển khoản không chứa mã đơn hợp lệ: ${content}`);
    }

    // Luôn trả về 200 sớm để SePay không gửi lại
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("🔥 Lỗi Webhook:", error);
    // Vẫn trả về 200 để tránh SePay retry liên tục khi có lỗi logic
    return res.status(200).json({ success: true });
  }
});

// 2. API: Frontend gọi vào đây để kiểm tra trạng thái đơn (Long-polling)
router.get("/check-status/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    // Trả về true nếu trạng thái là PAID
    res.status(200).json({
      isPaid: order.status === "PAID",
      status: order.status,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
});

router.get("/admin/all", async (req, res) => {
  try {
    let {
      page = 0,
      limit = 10,
      search,
      minAmount,
      maxAmount,
      gateway,
    } = req.query;
    const skip = parseInt(page) * parseInt(limit);

    let query = {};

    if (search) {
      query.$or = [{ content: { $regex: search, $options: "i" } }];
    }

    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = parseFloat(minAmount);
      if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
    }

    if (gateway) query.gateway = gateway;

    const totalCount = await Transaction.countDocuments(query);
    const data = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("orderId", "totalAmount status"); // Lấy thêm info đơn hàng để đối soát

    res.status(200).json({ success: true, data, totalCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
