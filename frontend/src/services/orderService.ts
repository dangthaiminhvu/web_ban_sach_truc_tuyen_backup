import { AppConfig } from "../config/appConfig";
import type { Order, CreateOrderPayload } from "../types/Order";

export const orderService = {
  // Lấy danh sách đơn hàng
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      status?: string;
      voucherCode?: string;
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
    totalCount: number;
    message?: string;
  }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(
      `${AppConfig.routes.orders}/trash/deleted${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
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

  // Cập nhật hàm CREATE để nhận payload có accountVoucherId
  create: async (
    data: CreateOrderPayload
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.orders, data);
    return { success: true, data: res.data.data || res.data };
  },

  // Cập nhật trạng thái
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

  // Cập nhật thông tin đơn hàng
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

  // Xóa đơn hàng (Soft delete theo backend mới)
  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.orders}/${id}`);
    return { success: true, message: res.data.message };
  },
};
