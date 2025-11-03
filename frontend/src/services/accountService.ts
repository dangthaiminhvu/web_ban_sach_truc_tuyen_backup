import type { Account } from "../types/Account";
import { AppConfig } from "../config/appConfig";

const ACCOUNT_URL = AppConfig.routes.account; // "/accounts"

export const accountService = {
  // 📘 Lấy danh sách tài khoản (phân trang + filter)
  getAll: async (
    page: number = 1,
    limit: number = 20,
    role?: string,
    status?: string
  ) => {
    const params: Record<string, any> = { page, limit };
    if (role) params.role = role;
    if (status) params.status = status;

    const res = await AppConfig.api.get(ACCOUNT_URL, { params });
    return res.data; // { success, page, limit, total, totalPages, data }
  },

  // 📘 Lấy chi tiết 1 tài khoản
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${ACCOUNT_URL}/${id}`);
    return res.data; // { success, data }
  },

  // 📘 Tạo tài khoản mới
  create: async (data: Partial<Account>) => {
    const res = await AppConfig.api.post(ACCOUNT_URL, data);
    return res.data;
  },

  // 📘 Cập nhật tài khoản
  update: async (id: string, data: Partial<Account>) => {
    const res = await AppConfig.api.put(`${ACCOUNT_URL}/${id}`, data);
    return res.data;
  },

  // 📘 Xóa tài khoản
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${ACCOUNT_URL}/${id}`);
    return res.data;
  },
};
