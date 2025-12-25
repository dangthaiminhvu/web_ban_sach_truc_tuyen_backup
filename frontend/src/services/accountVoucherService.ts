import { AppConfig } from "../config/appConfig";
import type { AccountVoucher } from "../types/AccountVoucher";

export const accountVoucherService = {
  /**
   * Lấy danh sách voucher đã lưu của người dùng (hoặc tất cả nếu là Admin)
   * Có hỗ trợ filter theo trạng thái, mã voucher, thông tin user...
   */
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      isUsedUp?: boolean;
      voucherCode?: string;
      voucherStatus?: string;
      // Filter dành cho Admin
      username?: string;
      email?: string;
      accountId?: string;
    }
  ): Promise<{
    success: boolean;
    data: AccountVoucher[];
    totalCount: number;
  }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            value.toString()
          )}`;
        }
      }
    }

    const url = `${AppConfig.routes.accountVouchers}${query}`;

    const res = await AppConfig.api.get(url);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data?.totalCount ?? 0,
    };
  },

  /**
   * Xem chi tiết 1 bản ghi AccountVoucher (thường ít dùng)
   */
  getById: async (
    id: string
  ): Promise<{ success: boolean; data: AccountVoucher; message?: string }> => {
    const url = `${
      AppConfig.routes.accountVouchers || "/api/account-vouchers"
    }/${id}`;
    const res = await AppConfig.api.get(url);
    return { success: true, data: res.data.data };
  },

  /**
   * Lưu voucher vào ví (Save Voucher)
   * @param voucherId ID của Voucher gốc cần lưu
   */
  save: async (
    voucherId: string
  ): Promise<{ success: boolean; data: AccountVoucher; message?: string }> => {
    const url = AppConfig.routes.accountVouchers || "/api/account-vouchers";
    const res = await AppConfig.api.post(url, { voucherId });
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  /**
   * (ADMIN) Cấp voucher cho một người dùng cụ thể
   * @param userId ID của tài khoản người nhận
   * @param voucherId ID của voucher cần cấp
   */
  giveToUser: async (
    userId: string,
    voucherId: string
  ): Promise<{ success: boolean; message?: string }> => {
    const url = `${AppConfig.routes.accountVouchers}/give-to-user`;

    const res = await AppConfig.api.post(url, {
      userId,
      voucherId,
    });

    return res.data;
  },

  /**
   * Xóa voucher khỏi ví (Hủy lưu)
   * @param id ID của bản ghi AccountVoucher (KHÔNG PHẢI voucherId gốc)
   */
  remove: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const url = `${
      AppConfig.routes.accountVouchers || "/api/account-vouchers"
    }/${id}`;
    const res = await AppConfig.api.delete(url);
    return { success: true, message: res.data.message };
  },
};
