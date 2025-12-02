import { AppConfig } from "../config/appConfig";
import type { Permission } from "../types/Permission";
import type { Role } from "../types/Role";

export const roleService = {
  // Lấy tất cả role
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.roles);
    return res.data; // { success, data, message }
  },

  // Lấy chi tiết 1 role
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${AppConfig.routes.roles}/${id}`);
    return res.data;
  },

  // Tạo role mới
  create: async (data: { name: string; permissions: Permission[] }) => {
    const res = await AppConfig.api.post(AppConfig.routes.roles, data);
    return res.data;
  },

  // Cập nhật role
  update: async (
    id: string,
    data: { name?: string; permissions?: Permission[] }
  ) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.roles}/${id}`,
      data
    );
    return res.data;
  },

  // Xóa role
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.roles}/${id}`);
    return res.data;
  },

  // Lấy role phân trang
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      resource?: string;
    }
  ): Promise<{ success: boolean; data: Role[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.roles}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },
};
