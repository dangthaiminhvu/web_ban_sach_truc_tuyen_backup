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
  ): Promise<{ success: boolean; data: any[]; totalCount: number }> => {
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

  getMe: async (): Promise<{ success: boolean; data: any | null }> => {
    try {
      const res = await AppConfig.api.get(`${AppConfig.routes.carts}/me`);
      return {
        success: true,
        data: res.data?.data ?? null,
      };
    } catch (error: any) {
      console.error("Lỗi getMe:", error.response?.data || error.message);
      return { success: false, data: null };
    }
  },

  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${AppConfig.routes.carts}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },
  create: async (data: Partial<Cart>) => {
    const res = await AppConfig.api.post(AppConfig.routes.carts, data);
    return { success: true, data: res.data.data || res.data };
  },
  update: async (id: string, data: Partial<Cart>) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.carts}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.carts}/${id}`);
    return { success: true, message: res.data.message };
  },

  // --- CÁC HÀM QUAN TRỌNG (ĐÃ SỬA URL) ---

  addItem: async (data: {
    cartId: string;
    bookId: string;
    quantity: number;
    price: number;
  }) => {
    try {
      // URL đúng: /cart-items (vì base đã là /api)
      const res = await AppConfig.api.post("/cart-items", data);
      return { success: true, data: res.data.data, message: res.data.message };
    } catch (error: any) {
      console.error("Lỗi addItem:", error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Lỗi kết nối server",
      };
    }
  },

  updateItem: async (itemId: string, data: { quantity: number }) => {
    const res = await AppConfig.api.put(`/cart-items/${itemId}`, data);
    return { success: true, data: res.data.data || res.data };
  },

  deleteItem: async (itemId: string) => {
    const res = await AppConfig.api.delete(`/cart-items/${itemId}`);
    return { success: true, message: res.data.message };
  },

  getMyCartId: async (): Promise<string | null> => {
    try {
      const res = await cartService.get();
      if (res.success && res.data.length > 0) return res.data[0]._id;

      const createRes = await cartService.create({});
      if (createRes.success && createRes.data) return createRes.data._id;
      return null;
    } catch (error) {
      console.error("Lỗi getMyCartId:", error);
      return null;
    }
  },
};
