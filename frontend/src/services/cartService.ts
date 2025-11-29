import { AppConfig } from "../config/appConfig";
import type { Cart } from "../types/Cart";

export const cartService = {
  /**
   * Lấy tất cả carts (admin) hoặc cart của user hiện tại
   */
  getAll: async (): Promise<{
    success: boolean;
    data: Cart[];
    count?: number;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.carts);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      count: res.data?.count,
    };
  },

  /**
   * Lấy cart theo ID
   */
  getById: async (id: string): Promise<{
    success: boolean;
    data: Cart;
  }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.carts}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  /**
   * Lấy cart của user hiện tại
   */
  getMyCart: async (): Promise<{
    success: boolean;
    data: Cart | null;
  }> => {
    try {
      const res = await AppConfig.api.get(AppConfig.routes.carts);
      const carts = Array.isArray(res.data?.data) ? res.data.data : [];
      // Tìm cart của user hiện tại (thường là cart đầu tiên nếu user chỉ có 1 cart)
      const myCart = carts.find(
        (cart: Cart) =>
          typeof cart.accountId === "object" &&
          cart.accountId._id === localStorage.getItem("userId")
      ) || carts[0] || null;
      return { success: true, data: myCart };
    } catch (error) {
      return { success: false, data: null };
    }
  },

  /**
   * Tạo cart mới cho user hiện tại
   */
  create: async (): Promise<{
    success: boolean;
    data: Cart;
    message?: string;
  }> => {
    const res = await AppConfig.api.post(AppConfig.routes.carts);
    return {
      success: true,
      data: res.data.data || res.data,
      message: res.data.message,
    };
  },

  /**
   * Cập nhật cart
   */
  update: async (
    id: string,
    data: Partial<Cart>
  ): Promise<{
    success: boolean;
    data: Cart;
    message?: string;
  }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.carts}/${id}`,
      data
    );
    return {
      success: true,
      data: res.data.data || res.data,
      message: res.data.message,
    };
  },

  /**
   * Xóa cart
   */
  delete: async (id: string): Promise<{
    success: boolean;
    message?: string;
  }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.carts}/${id}`);
    return { success: true, message: res.data.message };
  },
};

