import { AppConfig } from "../config/appConfig";
import type { Cart } from "../types/Cart";

export const cartService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      accountName?: string;
      minTotalAmount?: number;
      maxTotalAmount?: number;
    }
  ): Promise<{ success: boolean; data: Cart[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.carts}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Cart; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.carts}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  create: async (
    data: Partial<Cart>
  ): Promise<{ success: boolean; data: Cart; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.carts, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: Partial<Cart>
  ): Promise<{ success: boolean; data: Cart; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.carts}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.carts}/${id}`);
    return { success: true, message: res.data.message };
  },
};
