import mongoose from "mongoose";
import Order from "./models/Order.js"; // Đảm bảo đường dẫn này đúng tới file Order.js của bạn

async function run() {
  try {
    console.log("🔌 Connecting to MongoDB...");
    // Sử dụng chuỗi kết nối bạn đã cung cấp
    await mongoose.connect(
      "mongodb+srv://dev_user:9QIk3X4OapuTTM9Y@dinhvangmu.leonhoh.mongodb.net/WebMuiMuc?retryWrites=true&w=majority"
    );

    // Tìm các đơn hàng có totalAmount không phải số nguyên
    // Sử dụng toán tử $mod để tìm số chia 1 có dư khác 0
    const orders = await Order.find({
      $expr: {
        $ne: [{ $mod: ["$totalAmount", 1] }, 0],
      },
    });

    console.log(`🔍 Found ${orders.length} orders with decimal amounts`);

    if (orders.length === 0) {
      console.log("✅ No orders need fixing.");
      process.exit(0);
    }

    for (const order of orders) {
      console.log(`-----------------------------------`);
      console.log(`📄 Processing Order ID: ${order._id}`);

      const oldTotal = order.totalAmount;
      const oldDiscount = order.discountAmount;

      // Thực hiện làm tròn số nguyên (Math.round) cho tất cả các trường tiền tệ
      order.subTotal = Math.round(order.subTotal || 0);
      order.discountAmount = Math.round(order.discountAmount || 0);
      order.shippingFee = Math.round(order.shippingFee || 0);
      order.totalAmount = Math.round(order.totalAmount || 0);

      // Kiểm tra lại logic: Total = Subtotal - Discount + Ship
      // Đôi khi làm tròn riêng lẻ từng cái có thể lệch 1đ, ta ép theo công thức cuối cho chuẩn
      const checkTotal =
        order.subTotal - order.discountAmount + order.shippingFee;
      if (order.totalAmount !== checkTotal && checkTotal >= 0) {
        order.totalAmount = checkTotal;
      }

      console.log(`   Subtotal: ${Math.round(order.subTotal)}`);
      console.log(`   Discount: ${oldDiscount} → ${order.discountAmount}`);
      console.log(`   Total   : ${oldTotal} → ${order.totalAmount}`);

      await order.save();
      console.log(`   ✔ Updated successfully!`);
    }

    console.log("-----------------------------------");
    console.log("🎉 Done! All order amounts are now integers.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

run();
