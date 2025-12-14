import { AppConfig } from "../config/appConfig";
import type { Company } from "../types/Company";

export const companyService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      taxCode?: string;
      description?: string;
      storeAddress?: string;
      mainPhone?: string;
      mainEmail?: string;
      status?: string;
    }
  ): Promise<{ success: boolean; data: Company[]; totalCount: number }> => {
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
      `${AppConfig.routes.companies}${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách công ty trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      taxCode?: string;
      description?: string;
      storeAddress?: string;
      mainPhone?: string;
      mainEmail?: string;
      status?: string;
    }
  ): Promise<{ success: boolean; data: Company[]; totalCount: number }> => {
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
      `${AppConfig.routes.companies}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục công ty
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Company; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.companies}/restore/${id}`
    );
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
      message: res.data?.message,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.companies}/${id}`);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  create: async (
    data: Partial<Company>
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.companies, data);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  update: async (
    id: string,
    data: Partial<Company>
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.companies}/${id}`,
      data
    );
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.companies}/${id}`
    );
    return {
      success: res.data?.success ?? true,
      message: res.data?.message,
    };
  },
};
