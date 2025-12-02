import { AppConfig } from "../config/appConfig";
import type { BookCover } from "../types/BookCover";

export const bookCoverService = {
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.bookCovers);
    return res.data; // { success, data, message }
  },

  getOne: async (id: string) => {
    const res = await AppConfig.api.get(`${AppConfig.routes.bookCovers}/${id}`);
    return res.data;
  },

  create: async (data: Partial<BookCover>) => {
    const res = await AppConfig.api.post(AppConfig.routes.bookCovers, data);
    return res.data;
  },

  update: async (id: string, data: Partial<BookCover>) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.bookCovers}/${id}`,
      data
    );
    return res.data;
  },

  delete: async (id: string) => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.bookCovers}/${id}`
    );
    return res.data;
  },

  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      description?: string;
    }
  ): Promise<{ success: boolean; data: BookCover[]; totalCount: number }> => {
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
      `${AppConfig.routes.bookCovers}${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },
};
