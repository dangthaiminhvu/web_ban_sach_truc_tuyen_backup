import { AppConfig } from "../config/appConfig";
import type { Order } from "../types/Order";

export const orderService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      status?: string;
      paymentMethod?: string;
      shippingAddress?: string;
      accountName?: string;
      minOrderDate?: string;
      maxOrderDate?: string;
      minTotalAmount?: number;
      maxTotalAmount?: number;
    }
  ): Promise<{ success: boolean; data: Order[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.orders}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách đơn hàng trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      status?: string;
      paymentMethod?: string;
      shippingAddress?: string;
      accountName?: string;
      minOrderDate?: string;
      maxOrderDate?: string;
      minTotalAmount?: number;
      maxTotalAmount?: number;
    }
  ): Promise<{
    success: boolean;
    data: Order[];
    totalCount: number; // Đổi tên thành totalCount cho đồng bộ với UI
    message?: string;
  }> => {
    // 1. Build Query String (Giống hệt hàm get)
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    // 2. Gọi API
    const res = await AppConfig.api.get(
      `${AppConfig.routes.orders}/trash/deleted${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      // Map cả totalCount hoặc count tùy backend trả về để UI không bị lỗi
      totalCount: res.data?.totalCount ?? res.data?.count ?? 0,
      message: res.data?.message,
    };
  },

  // Khôi phục đơn hàng
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Order; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.orders}/restore/${id}`
    );
    return {
      success: true,
      data: res.data.data,
      message: res.data.message,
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

  // Hàm chuyên biệt để cập nhật trạng thái (Duyệt đơn, Giao hàng, Hủy...)
  updateStatus: async (
    id: string,
    status: string
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.orders}/${id}/status`,
      { status }
    );
    return { success: true, data: res.data.order || res.data.data };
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
