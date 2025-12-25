import { AppConfig } from "../config/appConfig";
import type { Author } from "../types/Author";

export const authorService = {
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.authors);
    return res.data; // trả về { success, data, message }
  },

  create: async (data: Partial<Author>) => {
    const res = await AppConfig.api.post(AppConfig.routes.authors, data);
    return res.data; // trả về { success, data, message }
  },

  update: async (id: string, data: Partial<Author>) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.authors}/${id}`,
      data
    );
    return res.data;
  },

  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.authors}/${id}`);
    return res.data;
  },

  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      firstName?: string;
      lastName?: string;
      email?: string;
      address?: string;
      gender?: string;
      minDateOfBirth?: string;
      maxDateOfBirth?: string;
    }
  ): Promise<{ success: boolean; data: Author[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.authors}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách tác giả trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      firstName?: string;
      lastName?: string;
      email?: string;
      address?: string;
      gender?: string;
      minDateOfBirth?: string;
      maxDateOfBirth?: string;
    }
  ): Promise<{ success: boolean; data: Author[]; totalCount: number }> => {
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
      `${AppConfig.routes.authors}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục tác giả
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Author; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.authors}/restore/${id}`
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },
};
