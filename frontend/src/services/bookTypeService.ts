import { AppConfig } from "../config/appConfig";
import type { BookType } from "../types/BookType";

export const bookTypeService = {
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.bookTypes);
    return res.data; // { success, data, message }
  },

  getParents: async () => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.bookTypes}/parents`
    );
    return res.data;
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
};
