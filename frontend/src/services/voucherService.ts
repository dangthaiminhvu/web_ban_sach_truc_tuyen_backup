import type { Voucher } from "../types/Voucher";
import { AppConfig } from "../config/appConfig";

const VOUCHER_URL = AppConfig.routes.voucher; // "/vouchers"

export const voucherService = {
  // 📘 Lấy danh sách tất cả voucher
  getAll: async () => {
    const res = await AppConfig.api.get(VOUCHER_URL);
    return res.data; // { success, count, data }
  },

  // 📘 Lấy chi tiết 1 voucher
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${VOUCHER_URL}/${id}`);
    return res.data; // { success, data }
  },

  // 📘 Tạo mới voucher (chỉ ADMIN)
  create: async (
    data: Pick<
      Voucher,
      | "code"
      | "description"
      | "discountType"
      | "discountValue"
      | "minOrderAmount"
      | "maxDiscount"
      | "startDate"
      | "endDate"
      | "quantity"
      | "usageLimit"
      | "status"
      | "isActive"
    >
  ) => {
    const res = await AppConfig.api.post(VOUCHER_URL, data);
    return res.data; // { success, message, data }
  },

  // 📘 Cập nhật voucher (chỉ ADMIN)
  update: async (id: string, data: Partial<Voucher>) => {
    const res = await AppConfig.api.put(`${VOUCHER_URL}/${id}`, data);
    return res.data; // { success, message, data }
  },

  // 📘 Xóa voucher (chỉ ADMIN)
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${VOUCHER_URL}/${id}`);
    return res.data; // { success, message }
  },
};
