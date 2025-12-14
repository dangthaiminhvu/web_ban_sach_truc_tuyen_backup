import { AppConfig } from "../config/appConfig";
import type { Permission } from "../types/Permission";
import type { Role } from "../types/Role";

export const roleService = {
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

  // Lấy danh sách role trong thùng rác
  getTrash: async (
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
    const res = await AppConfig.api.get(
      `${AppConfig.routes.roles}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục role
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Role; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.roles}/restore/${id}`
    );
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
      message: res.data?.message,
    };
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
};
