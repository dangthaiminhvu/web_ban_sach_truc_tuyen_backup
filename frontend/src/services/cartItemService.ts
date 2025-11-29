import { AppConfig } from "../config/appConfig";
import type { CartItem } from "../types/CartItem";

const CART_ITEMS_URL = AppConfig.routes.cartItems;

export const cartItemService = {
  /**
   * Lấy tất cả cart items
   */
  getAll: async (): Promise<{
    success: boolean;
    data: CartItem[];
    count?: number;
  }> => {
    const res = await AppConfig.api.get(CART_ITEMS_URL);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      count: res.data?.count,
    };
  },

  /**
   * Lấy cart items theo cartId
   */
  getByCartId: async (cartId: string): Promise<{
    success: boolean;
    data: CartItem[];
  }> => {
    const res = await AppConfig.api.get(CART_ITEMS_URL);
    const allItems = Array.isArray(res.data?.data) ? res.data.data : [];
    // Filter items theo cartId
    const items = allItems.filter(
      (item: CartItem) =>
        (typeof item.cartId === "string"
          ? item.cartId
          : item.cartId._id) === cartId
    );
    return { success: true, data: items };
  },

  /**
   * Lấy cart items của user hiện tại
   */
  getMyCartItems: async (): Promise<{
    success: boolean;
    data: CartItem[];
  }> => {
    try {
      const res = await AppConfig.api.get(CART_ITEMS_URL);
      const allItems = Array.isArray(res.data?.data) ? res.data.data : [];
      // Backend sẽ filter theo user, nên trả về tất cả items
      return { success: true, data: allItems };
    } catch (error) {
      return { success: false, data: [] };
    }
  },

  /**
   * Lấy cart item theo ID
   */
  getById: async (id: string): Promise<{
    success: boolean;
    data: CartItem;
  }> => {
    const res = await AppConfig.api.get(`${CART_ITEMS_URL}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  /**
   * Thêm sản phẩm vào giỏ hàng
   */
  create: async (
    data: Pick<CartItem, "cartId" | "bookId" | "quantity" | "price">
  ): Promise<{
    success: boolean;
    data: CartItem;
    message?: string;
  }> => {
    const res = await AppConfig.api.post(CART_ITEMS_URL, data);
    return {
      success: true,
      data: res.data.data || res.data,
      message: res.data.message,
    };
  },

  /**
   * Cập nhật cart item
   */
  update: async (
    id: string,
    data: Partial<Pick<CartItem, "quantity" | "price">>
  ): Promise<{
    success: boolean;
    data: CartItem;
    message?: string;
  }> => {
    const res = await AppConfig.api.put(`${CART_ITEMS_URL}/${id}`, data);
    return {
      success: true,
      data: res.data.data || res.data,
      message: res.data.message,
    };
  },

  /**
   * Xóa cart item
   */
  delete: async (id: string): Promise<{
    success: boolean;
    message?: string;
  }> => {
    const res = await AppConfig.api.delete(`${CART_ITEMS_URL}/${id}`);
    return { success: true, message: res.data.message };
  },
};

