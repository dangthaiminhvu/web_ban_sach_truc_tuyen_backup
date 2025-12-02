import { AppConfig } from "../config/appConfig";
import type { Distributor } from "../types/Distributor";

export const distributorService = {
  /** Lấy tất cả nhà phân phối */
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.distributors);
    return res.data; // { success, data, message }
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
};
