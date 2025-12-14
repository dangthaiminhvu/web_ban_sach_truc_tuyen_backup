import { AppConfig } from "../config/appConfig";
import type { Publisher } from "../types/Publisher";

export const publisherService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      taxCode?: string;
    }
  ): Promise<{ success: boolean; data: Publisher[]; totalCount: number }> => {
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
      `${AppConfig.routes.publishers}${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách nhà xuất bản trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      taxCode?: string;
    }
  ): Promise<{ success: boolean; data: Publisher[]; totalCount: number }> => {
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
      `${AppConfig.routes.publishers}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục nhà xuất bản
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Publisher; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.publishers}/restore/${id}`
    );
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
      message: res.data?.message,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.publishers}/${id}`);
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  create: async (
    data: Partial<Publisher>
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.publishers, data);
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  update: async (
    id: string,
    data: Partial<Publisher>
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.publishers}/${id}`,
      data
    );
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  delete: async (id: string): Promise<void> => {
    await AppConfig.api.delete(`${AppConfig.routes.publishers}/${id}`);
  },
};
