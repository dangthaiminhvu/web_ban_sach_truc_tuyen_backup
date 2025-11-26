import cron from "node-cron";
import Banner from "../models/Banner.js";

// Chạy mỗi phút, kiểm tra banner hết hạn
cron.schedule("* * * * *", async () => {
  const now = new Date();
  try {
    const result = await Banner.updateMany(
      { endDate: { $lt: now }, isActive: true },
      { isActive: false }
    );
    if (result.modifiedCount > 0) {
      console.log(`Đã tự động ẩn ${result.modifiedCount} banner hết hạn`);
    }
  } catch (err) {
    console.error("Lỗi khi cập nhật trạng thái banner:", err);
  }
});
