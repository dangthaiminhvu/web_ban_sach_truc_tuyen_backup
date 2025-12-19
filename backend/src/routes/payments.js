import express from "express";
import Order from "../models/Order.js";

const router = express.Router();

// 1. API: SePay gọi vào đây để báo tiền về (Webhook)
router.post("/sepay-webhook", async (req, res) => {
  try {
    const { content, amount } = req.body;
    console.log(`💰 Tiền về: ${amount} - Nội dung: ${content}`);

    // Regex tìm chữ DH + Mã đơn (Ví dụ: DH6762d...)
    const match = content.match(/DH([a-zA-Z0-9]+)/);

    console.log(match);

    if (match && match[1]) {
      const orderId = match[1];
      const order = await Order.findById(orderId);

      console.log(order);
      // Nếu đơn chưa thanh toán & số tiền chuyển >= giá trị đơn
      if (order && order.status === "PENDING") {
        const receivedAmount = parseFloat(amount);
        if (receivedAmount >= order.totalAmount) {
          order.status = "PAID";
          order.paymentMethod = "BANK_TRANSFER";
          order.paidAt = new Date();
          await order.save();
          console.log(`✅ Đã xác nhận đơn hàng: ${orderId}`);
          return res.status(200).json({ success: true });
        }
      }
    }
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

export default router;
