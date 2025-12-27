import express from "express";
import Order from "../models/Order.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 1. API: SePay gọi vào đây để báo tiền về (Webhook)
router.post("/sepay-webhook", async (req, res) => {
  // 1. Phản hồi SePay ngay lập tức để tránh Timeout/No Response
  res.status(200).json({ success: true });

  try {
    const { content, transferAmount, id } = req.body;
    if (!content) return;

    console.log("--- NHẬN WEBHOOK MỚI ---");
    console.log("Nội dung:", content);

    // 2. Regex cải tiến: Tìm chuỗi 24 ký tự đứng ngay sau chữ DH
    // Chúng ta dùng \w{24} để lấy đúng 24 ký tự alphanumeric của MongoDB ID
    const match = content.match(/DH([a-fA-F0-9]{24})/);

    if (match && match[1]) {
      const orderId = match[1];
      console.log("🔍 Đang tìm đơn hàng ID:", orderId);

      const order = await Order.findById(orderId);

      if (order) {
        const receivedAmount = Number(transferAmount);

        // Lưu giao dịch để đối soát (Transaction)
        await Transaction.create({
          orderId: order._id,
          amount: receivedAmount,
          content: content,
          transactionReference: id ? id.toString() : "N/A",
        });

        // 3. So khớp số tiền
        if (order.status === "PENDING" && receivedAmount >= order.totalAmount) {
          order.status = "PAID";
          order.paymentMethod = "BANK_TRANSFER";
          await order.save();
          console.log(`✅ Đã cập nhật PAID cho đơn hàng: ${orderId}`);
        } else {
          console.log(
            `⚠️ Không khớp: Status=${order.status}, Tiền nhận=${receivedAmount}, Cần=${order.totalAmount}`
          );
        }
      } else {
        console.log("❌ Không tìm thấy đơn hàng này trong Database");
      }
    } else {
      console.log("❌ Không tìm thấy mã đơn 24 ký tự trong nội dung:", content);
    }
  } catch (error) {
    // Catch lỗi để server không bị crash
    console.error("🔥 Lỗi xử lý Webhook nội bộ:", error.message);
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
