import { AppConfig } from "../config/appConfig";
import type { Book } from "../types/Book";

export const bookService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Book[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.books);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getPaginated: async (
    page = 0,
    pageSize = 10
  ): Promise<{ success: boolean; data: Book[]; totalCount: number }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.books}?page=${page}&pageSize=${pageSize}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.books}/${id}`);
    return { success: true, data: res.data };
  },

  getByType: async (
    typeId: string,
    sort: "latest" | "top" = "latest",
    limit: number = 10
  ): Promise<{ success: boolean; data: Book[]; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.books}/by-type/${typeId}?sort=${sort}&limit=${limit}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getByParentType: async (parentTypeId: string, limit = 12) => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.books}/by-parent-type/${parentTypeId}?limit=${limit}`
    );
    return res.data; // { success, data, count, message? }
  },

  create: async (
    data: Partial<Book>
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.books, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: Partial<Book>
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.books}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.books}/${id}`);
    return { success: true, message: res.data.message };
  },
};
