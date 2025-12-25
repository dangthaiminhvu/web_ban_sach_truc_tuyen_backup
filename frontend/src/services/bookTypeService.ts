import { AppConfig } from "../config/appConfig";
import type { BookType } from "../types/BookType";

export interface BookTypeTree extends BookType {
  children: BookTypeTree[];
  path?: string;
}

export const bookTypeService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      parentName?: string;
    }
  ): Promise<{ success: boolean; data: BookType[]; totalCount: number }> => {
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
      `${AppConfig.routes.bookTypes}${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.total ?? res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách loại sách trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      parentName?: string;
    }
  ): Promise<{ success: boolean; data: BookType[]; totalCount: number }> => {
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
      `${AppConfig.routes.bookTypes}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục loại sách
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: BookType; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.bookTypes}/restore/${id}`
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  getParents: async () => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.bookTypes}/parents`
    );
    return res.data;
  },

  getTree: async (): Promise<{ success: boolean; data: BookTypeTree[] }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.bookTypes}/tree`);
    return {
      success: res.data.success,
      data: Array.isArray(res.data.data) ? res.data.data : [],
    };
  },

  getBySlug: async (
    slug: string
  ): Promise<{ success: boolean; data: BookType; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.bookTypes}/by-slug/${slug}`
    );
    return {
      success: res.data.success,
      data: res.data.data,
    };
  },

  create: async (data: Partial<BookType>) => {
    const res = await AppConfig.api.post(AppConfig.routes.bookTypes, data);
    return res.data;
  },

  update: async (id: string, data: Partial<BookType>) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.bookTypes}/${id}`,
      data
    );
    return res.data;
  },

  delete: async (id: string) => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.bookTypes}/${id}`
    );
    return res.data;
  },
};
