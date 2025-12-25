import type { Voucher } from "../types/Voucher";
import { AppConfig } from "../config/appConfig";

const VOUCHER_URL = AppConfig.routes.voucher; // "/vouchers"

export const voucherService = {
  // Lấy danh sách voucher phân trang
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      code?: string;
      description?: string;
      discountType?: string;
      status?: string;
      isActive?: boolean;
      minDiscountValue?: number;
      maxDiscountValue?: number;
      minMinOrderAmount?: number;
      maxMinOrderAmount?: number;
      minMaxDiscount?: number;
      maxMaxDiscount?: number;
      minQuantity?: number;
      maxQuantity?: number;
      minUsageLimit?: number;
      maxUsageLimit?: number;
      minUsedCount?: number;
      maxUsedCount?: number;
      minStartDate?: string;
      maxStartDate?: string;
      minEndDate?: string;
      maxEndDate?: string;
    }
  ): Promise<{ success: boolean; data: Voucher[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          if (typeof value === "boolean") {
            query += `&${encodeURIComponent(key)}=${value}`;
          } else {
            query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
          }
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.vouchers}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách voucher trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      code?: string;
      description?: string;
      discountType?: string;
      status?: string;
      isActive?: boolean;
      minDiscountValue?: number;
      maxDiscountValue?: number;
      minMinOrderAmount?: number;
      maxMinOrderAmount?: number;
      minMaxDiscount?: number;
      maxMaxDiscount?: number;
      minQuantity?: number;
      maxQuantity?: number;
      minUsageLimit?: number;
      maxUsageLimit?: number;
      minUsedCount?: number;
      maxUsedCount?: number;
      minStartDate?: string;
      maxStartDate?: string;
      minEndDate?: string;
      maxEndDate?: string;
    }
  ): Promise<{ success: boolean; data: Voucher[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          if (typeof value === "boolean") {
            query += `&${encodeURIComponent(key)}=${value}`;
          } else {
            query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
          }
        }
      }
    }
    const res = await AppConfig.api.get(`${VOUCHER_URL}/trash/deleted${query}`);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục voucher
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Voucher; message?: string }> => {
    const res = await AppConfig.api.patch(`${VOUCHER_URL}/restore/${id}`);
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
      message: res.data?.message,
    };
  },

  // Lấy chi tiết 1 voucher
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${VOUCHER_URL}/${id}`);
    return res.data; // { success, data }
  },

  // Tạo mới voucher (chỉ ADMIN)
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

  // Cập nhật voucher (chỉ ADMIN)
  update: async (id: string, data: Partial<Voucher>) => {
    const res = await AppConfig.api.put(`${VOUCHER_URL}/${id}`, data);
    return res.data; // { success, message, data }
  },

  // Xóa voucher (chỉ ADMIN)
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${VOUCHER_URL}/${id}`);
    return res.data; // { success, message }
  },
};
