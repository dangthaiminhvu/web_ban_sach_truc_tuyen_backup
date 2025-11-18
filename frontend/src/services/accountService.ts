import type { Account } from "../types/Account";
import { AppConfig } from "../config/appConfig";

const ACCOUNT_URL = AppConfig.routes.account; // "/accounts"

export const accountService = {
  // Lấy danh sách tài khoản (phân trang + filter)
  getAll: async (
    page: number = 1,
    limit: number = 20,
    roleId?: string, // tùy chọn, không còn fix tên role
    status?: string
  ) => {
    const params: Record<string, any> = { page, limit };
    if (roleId) params.role = roleId; // backend vẫn có thể lọc theo _id role nếu cần
    if (status) params.status = status;

    try {
      const res = await AppConfig.api.get(ACCOUNT_URL, { params });
      return res.data; // { success, page, limit, total, totalPages, data }
    } catch (err: any) {
      console.error(
        "accountService.getAll error:",
        err.response || err.message
      );
      throw err;
    }
  },

  // Lấy chi tiết 1 tài khoản
  getById: async (id: string) => {
    try {
      const res = await AppConfig.api.get(`${ACCOUNT_URL}/${id}`);
      return res.data; // { success, data }
    } catch (err: any) {
      console.error(
        `accountService.getById(${id}) error:`,
        err.response || err.message
      );
      throw err;
    }
  },

  // Tạo tài khoản mới
  create: async (data: Partial<Account>) => {
    const res = await AppConfig.api.post(ACCOUNT_URL, data);
    return res.data;
  },

  // Cập nhật tài khoản
  update: async (id: string, data: Partial<Account>) => {
    const res = await AppConfig.api.put(`${ACCOUNT_URL}/${id}`, data);
    return res.data;
  },

  // Xóa tài khoản
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${ACCOUNT_URL}/${id}`);
    return res.data;
  },
};
