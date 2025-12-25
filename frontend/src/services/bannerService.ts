import type { Banner } from "../types/Banner";
import { AppConfig } from "../config/appConfig";

const BANNER_URL = AppConfig.routes.banner;

export const bannerService = {
  // Lấy danh sách banner phân trang
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      title?: string;
      linkUrl?: string;
      position?: string;
      isActive?: boolean;
      minStartDate?: string;
      maxStartDate?: string;
      minEndDate?: string;
      maxEndDate?: string;
    }
  ): Promise<{ success: boolean; data: Banner[]; totalCount: number }> => {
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

    const res = await AppConfig.api.get(`${AppConfig.routes.banners}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách banner trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      title?: string;
      linkUrl?: string;
      position?: string;
      isActive?: boolean;
      minStartDate?: string;
      maxStartDate?: string;
      minEndDate?: string;
      maxEndDate?: string;
    }
  ): Promise<{ success: boolean; data: Banner[]; totalCount: number }> => {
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
    const res = await AppConfig.api.get(`${BANNER_URL}/trash/deleted${query}`);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục banner từ thùng rác
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Banner; message?: string }> => {
    const res = await AppConfig.api.patch(`${BANNER_URL}/restore/${id}`);
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  // Lấy chi tiết 1 banner
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${BANNER_URL}/${id}`);
    return res.data; // { success, data }
  },

  // Tạo banner mới
  create: async (data: Partial<Banner>) => {
    const res = await AppConfig.api.post(BANNER_URL, data);
    return res.data;
  },

  // Cập nhật banner
  update: async (id: string, data: Partial<Banner>) => {
    const res = await AppConfig.api.put(`${BANNER_URL}/${id}`, data);
    return res.data;
  },

  // Xóa banner
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${BANNER_URL}/${id}`);
    return res.data;
  },
};
