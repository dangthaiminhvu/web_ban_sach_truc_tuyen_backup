import { AppConfig } from "../config/appConfig";
import type { ShippingMethod } from "../types/ShippingMethod";

const SHIPPING_URL = AppConfig.routes.shippingMethods;

export const shippingMethodService = {
  // 1. Lấy danh sách (Đã thêm đầy đủ các trường filter)
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      description?: string;
      minPrice?: number | string;
      maxPrice?: number | string;
      isActive?: boolean | string;
    }
  ): Promise<{
    success: boolean;
    data: ShippingMethod[];
    totalCount: number;
  }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            String(value)
          )}`;
        }
      }
    }

    // Gọi API với query string tự build
    const res = await AppConfig.api.get(`${SHIPPING_URL}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data?.total ?? res.data?.totalCount ?? 0,
    };
  },

  // 2. Lấy danh sách rút gọn cho Dropdown (Filter)
  getListForFilter: async (): Promise<{ _id: string; name: string }[]> => {
    try {
      const res = await AppConfig.api.get(`${SHIPPING_URL}/list-filter`);
      return (res.data?.data || []).map((s: any) => ({
        _id: s._id,
        name: s.name || "Không tên",
      }));
    } catch (err) {
      console.error("Lỗi lấy danh sách vận chuyển cho filter:", err);
      return [];
    }
  },

  // 3. Lấy tất cả (Dự phòng)
  getAll: async (
    page: number = 1,
    limit: number = 20,
    isActive?: boolean | string
  ) => {
    const params: Record<string, any> = { page, limit };
    if (isActive !== undefined) params.isActive = isActive;

    try {
      const res = await AppConfig.api.get(SHIPPING_URL, { params });
      return res.data;
    } catch (err: any) {
      console.error(
        "shippingMethodService.getAll error:",
        err.response || err.message
      );
      throw err;
    }
  },

  // 4. Lấy thùng rác (Đã thêm đầy đủ các trường filter)
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      name?: string;
      description?: string;
      minPrice?: number | string;
      maxPrice?: number | string;
    }
  ): Promise<{
    success: boolean;
    data: ShippingMethod[];
    totalCount: number;
  }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            String(value)
          )}`;
        }
      }
    }

    const res = await AppConfig.api.get(
      `${SHIPPING_URL}/trash/deleted${query}`
    );

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount:
        res.data?.totalCount ?? res.data?.total ?? res.data?.count ?? 0,
    };
  },

  // 5. Khôi phục
  restore: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.patch(`${SHIPPING_URL}/restore/${id}`);
    return res.data;
  },

  // 6. Lấy chi tiết
  getById: async (id: string) => {
    try {
      const res = await AppConfig.api.get(`${SHIPPING_URL}/${id}`);
      return res.data;
    } catch (err: any) {
      console.error(
        `shippingMethodService.getById(${id}) error:`,
        err.response || err.message
      );
      throw err;
    }
  },

  // 7. Tạo mới
  create: async (data: Partial<ShippingMethod>) => {
    const res = await AppConfig.api.post(SHIPPING_URL, data);
    return res.data;
  },

  // 8. Cập nhật
  update: async (id: string, data: Partial<ShippingMethod>) => {
    const res = await AppConfig.api.put(`${SHIPPING_URL}/${id}`, data);
    return res.data;
  },

  // 9. Xóa
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${SHIPPING_URL}/${id}`);
    return res.data;
  },
};
