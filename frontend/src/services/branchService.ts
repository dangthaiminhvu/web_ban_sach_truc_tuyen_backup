import { AppConfig } from "../config/appConfig";
import type { Branch } from "../types/Branch";

const API = AppConfig.api;
const ROUTE = AppConfig.routes.branches;

export const branchService = {
  /** Lấy chi nhánh theo trang */
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      status?: string;
      companyName?: string;
    }
  ): Promise<{ success: boolean; data: Branch[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.branches}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  /** Lấy danh sách chi nhánh trong thùng rác */
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      address?: string;
      phone?: string;
      email?: string;
      status?: string;
      companyName?: string;
    }
  ): Promise<{
    success: boolean;
    data: Branch[];
    totalCount: number; // Đổi thành totalCount để đồng bộ với UI
    message?: string;
  }> => {
    // 1. Build Query String (Giống hệt hàm get)
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    // 2. Call API
    const res = await API.get(`${ROUTE}/trash/deleted${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      // Map cả totalCount hoặc count tùy backend trả về
      totalCount: res.data?.totalCount ?? res.data?.count ?? 0,
      message: res.data?.message,
    };
  },

  /** Khôi phục chi nhánh */
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Branch; message?: string }> => {
    const res = await API.patch(`${ROUTE}/restore/${id}`);
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  /** Lấy chi nhánh theo ID */
  getById: async (id: string): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.get(`${ROUTE}/${id}`);
    return res.data;
  },

  /** Tạo chi nhánh mới */
  create: async (
    data: Partial<Branch>
  ): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.post(ROUTE, data);
    return res.data;
  },

  /** Cập nhật chi nhánh */
  update: async (
    id: string,
    data: Partial<Branch>
  ): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.put(`${ROUTE}/${id}`, data);
    return res.data;
  },

  /** Xóa chi nhánh */
  delete: async (
    id: string
  ): Promise<{ success: boolean; message: string }> => {
    const res = await API.delete(`${ROUTE}/${id}`);
    return res.data;
  },
};
