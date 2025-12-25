import type { Account } from "./Account";
import type { Voucher } from "./Voucher";

export interface AccountVoucher {
  _id: string;

  // ID tham chiếu
  accountId: string;
  voucherId: string;

  // Dữ liệu được populate (do dùng $lookup và $unwind ở backend)
  voucher?: Voucher;
  account?: Account;

  usedCount: number; // Số lần người dùng này đã dùng voucher này
  isUsedUp: boolean; // Đã dùng hết lượt của riêng họ chưa

  createdAt: string;
  updatedAt: string;
}
