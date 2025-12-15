import mongoose from "mongoose";

/**
 * AccountVoucherSchema:
 * Lưu trữ mối quan hệ giữa một Tài khoản (Account) và một Voucher đã được lưu.
 * Dùng để quản lý số lần sử dụng của riêng người dùng đó đối với voucher này.
 */
const AccountVoucherSchema = new mongoose.Schema(
  {
    // ID của người dùng đã lưu voucher
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    // ID của voucher được lưu
    voucherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Voucher",
      required: true,
    },

    // 2. Số lần người dùng này đã áp dụng voucher vào các order thành công.
    // Sẽ được so sánh với Voucher.usageLimit để kiểm tra xem người dùng còn được dùng nữa hay không.
    usedCount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Trạng thái cho biết voucher này đã được sử dụng hết lượt bởi người dùng này chưa.
    // Giúp việc truy vấn nhanh hơn thay vì phải tính toán so sánh usedCount với Voucher.usageLimit
    isUsedUp: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Thêm createdAt và updatedAt
  }
);

// Thiết lập Unique Index (Chỉ mục duy nhất)
// Đảm bảo mỗi người dùng (accountId) chỉ có thể lưu một mã voucher (voucherId) một lần duy nhất.
AccountVoucherSchema.index({ accountId: 1, voucherId: 1 }, { unique: true });

//  pre-hook để lọc các bản ghi isUsedUp: true để mặc định chỉ hiển thị
// các voucher còn lượt sử dụng trong các route thông thường.

AccountVoucherSchema.pre(/^find/, function (next) {
  if (this.getFilter().isUsedUp === undefined) {
    this.where({ isUsedUp: false });
  }
  next();
});

export default mongoose.model("AccountVoucher", AccountVoucherSchema);
