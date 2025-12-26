import express from "express";
import Order from "../models/Order.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 1. API: SePay gọi vào đây để báo tiền về (Webhook)
router.post("/sepay-webhook", async (req, res) => {
  try {
    const { content, amount, transaction_id } = req.body; // transaction_id là mã từ SePay

    // Regex tìm mã đơn (Ví dụ: DH6762d...)
    const match = content.match(/DH([a-zA-Z0-9]+)/);

    if (match && match[1]) {
      const orderId = match[1];
      const order = await Order.findById(orderId);

      if (order) {
        const receivedAmount = parseFloat(amount);

        // 1. Luôn lưu lịch sử giao dịch (Dù số tiền có khớp hay không)
        await Transaction.create({
          orderId: order._id,
          amount: receivedAmount,
          content: content,
          transactionReference: transaction_id,
        });

        // 2. Nếu đơn đang chờ & tiền nhận được >= tiền đơn hàng
        if (order.status === "PENDING" && receivedAmount >= order.totalAmount) {
          order.status = "PAID";
          order.paymentMethod = "BANK_TRANSFER";
          // Bạn có thể thêm trường paidAt vào Order Model nếu muốn
          await order.save();
          console.log(`✅ Xác nhận thanh toán thành công cho đơn: ${orderId}`);
        }
      }
    }
    // Trả về 200 sớm để SePay không gửi lại
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Lỗi Webhook:", error);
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
      query.$or = [
        { content: { $regex: search, $options: "i" } },
        // Nếu muốn tìm theo mã đơn, bạn có thể bổ sung logic populate ở đây
      ];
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
