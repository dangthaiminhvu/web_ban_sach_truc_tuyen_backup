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
};
