// 📁 src/services/orderService.ts
import { AppConfig } from "../config/appConfig";
import type { Order } from "../types/Order";

export const orderService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Order[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.orders);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.orders}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  create: async (
    data: Partial<Order>
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.orders, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: Partial<Order>
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.orders}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.orders}/${id}`);
    return { success: true, message: res.data.message };
  },
};
