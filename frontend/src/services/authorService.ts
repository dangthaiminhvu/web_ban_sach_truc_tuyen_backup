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
};
