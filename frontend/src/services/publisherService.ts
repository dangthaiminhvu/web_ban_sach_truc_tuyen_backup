import { AppConfig } from "../config/appConfig";
import type { Publisher } from "../types/Publisher";

export const publisherService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Publisher[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.publishers);
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.publishers}/${id}`);
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  create: async (
    data: Partial<Publisher>
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.publishers, data);
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  update: async (
    id: string,
    data: Partial<Publisher>
  ): Promise<{ success: boolean; data: Publisher; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.publishers}/${id}`,
      data
    );
    return {
      success: res.data.success ?? true,
      data: res.data.data,
      message: res.data.message,
    };
  },

  delete: async (id: string): Promise<void> => {
    await AppConfig.api.delete(`${AppConfig.routes.publishers}/${id}`);
  },
};
