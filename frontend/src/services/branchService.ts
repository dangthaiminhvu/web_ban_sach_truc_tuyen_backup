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
  getTrash: async (): Promise<{
    success: boolean;
    data: Branch[];
    count: number;
    message?: string;
  }> => {
    const res = await API.get(`${ROUTE}/trash/deleted`);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      count: res.data?.count || 0,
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

  // /** Lấy tất cả chi nhánh */
  // getAll: async (): Promise<{ success: boolean; data: Branch[] }> => {
  //   const res = await API.get(ROUTE);
  //   return res.data;
  // },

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
