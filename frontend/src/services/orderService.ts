import { AppConfig } from "../config/appConfig";
import type { Order, CreateOrderPayload } from "../types/Order";

export const orderService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      isMine?: string;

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
      minSubTotal?: number | string;
      maxSubTotal?: number | string;
      minDiscount?: number | string;
      maxDiscount?: number | string;
      minShippingFee?: number | string;
      maxShippingFee?: number | string;
      shippingMethodId?: string;
      receiverName?: string;
      receiverPhone?: string;
    }
  ): Promise<{ success: boolean; data: Order[]; totalCount: number }> => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        // Kiểm tra chặt chẽ giá trị để tránh gửi rác lên URL
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    const res = await AppConfig.api.get(
      `${AppConfig.routes.orders}?${params.toString()}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  getTrash: async (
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
      minSubTotal?: number | string;
      maxSubTotal?: number | string;
      minDiscount?: number | string;
      maxDiscount?: number | string;
      minShippingFee?: number | string;
      maxShippingFee?: number | string;
      shippingMethodId?: string;
      receiverName?: string;
      receiverPhone?: string;
    }
  ): Promise<{
    success: boolean;
    data: Order[];
    totalCount: number;
    message?: string;
  }> => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("pageSize", pageSize.toString());

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== null) {
          params.append(key, value.toString() as string);
        }
      });
    }

    const res = await AppConfig.api.get(
      `${AppConfig.routes.orders}/trash/deleted?${params.toString()}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data?.totalCount ?? 0,
      message: res.data?.message,
    };
  },

  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Order; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.orders}/restore/${id}`
    );
    return { success: true, data: res.data.data, message: res.data.message };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.orders}/${id}`);
    return { success: true, message: res.data.message };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.orders}/${id}`);
    return { success: true, data: res.data.data || res.data };
  },

  create: async (
    data: CreateOrderPayload
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.orders, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: {
      receiverName?: string;
      receiverPhone?: string;
      shippingAddress?: string;
      paymentMethod?: string;
      totalAmount?: number;
      orderDetails?: any[]; // Mảng chi tiết để đồng bộ
    }
  ): Promise<{ success: boolean; data: Order; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.orders}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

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
};
