import type { Address } from "../types/Address";
import { AppConfig } from "../config/appConfig";

export const addressService = {
  getAll: async (params?: {
    accountId?: string;
    search?: string;
    isDefault?: boolean;
    page?: number;
    pageSize?: number;
  }): Promise<{
    success: boolean;
    data: Address[];
    totalCount?: number;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.get(AppConfig.routes.addresses, {
        params,
      });
      return {
        success: true,
        data: res.data?.data || [],
        totalCount: res.data?.total || 0, // Map thêm total nếu backend trả về
      };
    } catch (error: any) {
      return {
        success: false,
        data: [],
        message:
          error.response?.data?.message || "Lỗi khi lấy danh sách địa chỉ",
      };
    }
  },

  // Lấy chi tiết một địa chỉ
  getById: async (
    id: string
  ): Promise<{
    success: boolean;
    data: Address | null;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.get(
        `${AppConfig.routes.addresses}/${id}`
      );
      return {
        success: true,
        data: res.data?.data || null,
      };
    } catch (error: any) {
      console.error("Lỗi lấy địa chỉ:", error.response?.data || error.message);
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || "Lỗi khi lấy địa chỉ",
      };
    }
  },

  // Tạo địa chỉ mới
  // Tạo địa chỉ (Admin có thể truyền accountId)
  create: async (data: {
    recipientName: string;
    address: string;
    phone: string;
    isDefault?: boolean;
    accountId?: string; // [NEW] Cho phép Admin tạo hộ
  }): Promise<{
    success: boolean;
    data: Address | null;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.post(AppConfig.routes.addresses, data);
      return {
        success: true,
        data: res.data?.data || null,
        message: res.data?.message || "Thêm địa chỉ thành công",
      };
    } catch (error: any) {
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || "Lỗi khi thêm địa chỉ",
      };
    }
  },

  // Cập nhật địa chỉ
  update: async (
    id: string,
    data: Partial<{
      recipientName: string;
      address: string;
      phone: string;
      isDefault: boolean;
    }>
  ): Promise<{
    success: boolean;
    data: Address | null;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.put(
        `${AppConfig.routes.addresses}/${id}`,
        data
      );
      return {
        success: true,
        data: res.data?.data || null,
        message: res.data?.message || "Cập nhật địa chỉ thành công",
      };
    } catch (error: any) {
      console.error(
        "Lỗi cập nhật địa chỉ:",
        error.response?.data || error.message
      );
      return {
        success: false,
        data: null,
        message: error.response?.data?.message || "Lỗi khi cập nhật địa chỉ",
      };
    }
  },

  // Xóa địa chỉ
  delete: async (
    id: string
  ): Promise<{
    success: boolean;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.delete(
        `${AppConfig.routes.addresses}/${id}`
      );
      return {
        success: true,
        message: res.data?.message || "Xóa địa chỉ thành công",
      };
    } catch (error: any) {
      console.error("Lỗi xóa địa chỉ:", error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.message || "Lỗi khi xóa địa chỉ",
      };
    }
  },
};
