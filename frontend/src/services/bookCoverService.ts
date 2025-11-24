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
};
