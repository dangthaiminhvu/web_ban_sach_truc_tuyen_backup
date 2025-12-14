import type { Account } from "../types/Account";
import { AppConfig } from "../config/appConfig";

const ACCOUNT_URL = AppConfig.routes.account;

export const accountService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      username?: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      address?: string;
      gender?: "MALE" | "FEMALE" | "OTHER";
      isVerified?: boolean;
      dateOfBirthFrom?: string;
      dateOfBirthTo?: string;
      roleName?: string;
      status?: "ACTIVE" | "SUSPENDED" | "DELETED";
    }
  ): Promise<{ success: boolean; data: Account[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.account}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data?.total ?? 0,
    };
  },

  getListForFilter: async (): Promise<{ _id: string; name: string }[]> => {
    try {
      const res = await AppConfig.api.get(
        `${AppConfig.routes.account}/list-filter`
      );
      return (res.data?.data || []).map((u: any) => ({
        _id: u._id,
        name: u.username || "Không tên",
      }));
    } catch (err) {
      console.error("Lỗi lấy danh sách tài khoản cho filter:", err);
      return [];
    }
  },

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

  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      username?: string;
      email?: string;
      firstName?: string;
      lastName?: string;
      phone?: string;
      address?: string;
      gender?: "MALE" | "FEMALE" | "OTHER";
      isVerified?: boolean;
      dateOfBirthFrom?: string;
      dateOfBirthTo?: string;
      roleName?: string;
      status?: "ACTIVE" | "SUSPENDED" | "DELETED";
    }
  ): Promise<{ success: boolean; data: Account[]; totalCount: number }> => {
    // 1. Build Query String (Giống hệt hàm get)
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            String(value)
          )}`;
        }
      }
    }

    // 2. Gọi API Trash
    const res = await AppConfig.api.get(`${ACCOUNT_URL}/trash/deleted${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      // Map totalCount/count để UI không bị lỗi
      totalCount:
        res.data?.totalCount ?? res.data?.total ?? res.data?.count ?? 0,
    };
  },

  /** Khôi phục tài khoản */
  restore: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.patch(`${ACCOUNT_URL}/restore/${id}`);
    return res.data;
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
