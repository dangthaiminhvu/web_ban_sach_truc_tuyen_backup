import { AppConfig } from "../config/appConfig";
import type { Distributor } from "../types/Distributor";

export const distributorService = {
  /** Lấy nhà phân phối theo trang */
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      contactPerson?: string;
      status?: string;
      companyName?: string;
    }
  ): Promise<{ success: boolean; data: Distributor[]; totalCount: number }> => {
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
      `${AppConfig.routes.distributors}${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  /** Lấy danh sách nhà phân phối trong thùng rác */
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      contactPerson?: string;
      status?: string;
      companyName?: string;
    }
  ): Promise<{ success: boolean; data: Distributor[]; totalCount: number }> => {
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
      `${AppConfig.routes.distributors}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  /** Khôi phục nhà phân phối */
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Distributor; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.distributors}/restore/${id}`
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  /** Lấy chi tiết nhà phân phối theo ID */
  getById: async (id: string) => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.distributors}/${id}`
    );
    return res.data;
  },

  /** Tạo nhà phân phối mới */
  create: async (data: Partial<Distributor>) => {
    const res = await AppConfig.api.post(AppConfig.routes.distributors, data);
    return res.data;
  },

  /** Cập nhật nhà phân phối */
  update: async (id: string, data: Partial<Distributor>) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.distributors}/${id}`,
      data
    );
    return res.data;
  },

  /** Xóa nhà phân phối */
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.distributors}/${id}`
    );
    return res.data;
  },
};
