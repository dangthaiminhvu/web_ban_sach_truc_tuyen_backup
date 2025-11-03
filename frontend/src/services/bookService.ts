// 📁 src/services/bookService.ts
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

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.books}/${id}`);
    return { success: true, data: res.data };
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
