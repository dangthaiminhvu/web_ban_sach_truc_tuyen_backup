import cron from "node-cron";
import Banner from "../models/Banner.js";
import Voucher from "../models/Voucher.js";

// Tác vụ chạy MỖI PHÚT
cron.schedule("* * * * *", async () => {
  const now = new Date();
  try {
    // 1. Quét Banner
    const bannerRes = await Banner.updateMany(
      { endDate: { $lt: now }, isActive: true },
      { isActive: false }
    );
    if (bannerRes.modifiedCount > 0)
      console.log(`[Cron] Ẩn ${bannerRes.modifiedCount} banner.`);

    // 2. Quét Voucher (Gom vào đây vì Voucher cũng cần cập nhật trạng thái hết hạn nhanh chóng)
    const voucherRes = await Voucher.updateMany(
      {
        endDate: { $lt: now },
        status: "ACTIVE",
        isDeleted: false, // Đảm bảo không quét trúng voucher trong thùng rác
      },
      { status: "EXPIRED" }
    );
    if (voucherRes.modifiedCount > 0)
      console.log(`[Cron] Hết hạn ${voucherRes.modifiedCount} voucher.`);
  } catch (err) {
    console.error("[Cron Error]:", err);
  }
});
