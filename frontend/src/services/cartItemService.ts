// 📁 src/services/cartItemService.ts
import { AppConfig } from "../config/appConfig";
import type { CartItem } from "../types/CartItem";

export const cartItemService = {
  // Lấy danh sách cart items theo cartId
  getByCart: async (
    cartId: string
  ): Promise<{ success: boolean; data: CartItem[]; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.cartItems}?cartId=${cartId}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  // Lấy danh sách cart items theo accountId
  getByAccount: async (
    accountId: string
  ): Promise<{ success: boolean; data: CartItem[]; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.cartItems}?accountId=${accountId}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: CartItem; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.cartItems}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  create: async (
    data: Partial<CartItem>
  ): Promise<{ success: boolean; data: CartItem; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.cartItems, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: Partial<CartItem>
  ): Promise<{ success: boolean; data: CartItem; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.cartItems}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.cartItems}/${id}`
    );
    return { success: true, message: res.data.message };
  },
};
