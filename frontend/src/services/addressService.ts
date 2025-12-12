import type { Address } from "../types/Address";
import { AppConfig } from "../config/appConfig";

export const addressService = {
    // Lấy danh sách địa chỉ của user hiện tại
    getAll: async (): Promise<{
        success: boolean;
        data: Address[];
        message?: string;
    }> => {
        try {
            const res = await AppConfig.api.get(AppConfig.routes.addresses);
            return {
                success: true,
                data: res.data?.data || [],
            };
        } catch (error: any) {
            console.error("Lỗi lấy danh sách địa chỉ:", error.response?.data || error.message);
            return {
                success: false,
                data: [],
                message: error.response?.data?.message || "Lỗi khi lấy danh sách địa chỉ",
            };
        }
    },

    // Lấy chi tiết một địa chỉ
    getById: async (id: string): Promise<{
        success: boolean;
        data: Address | null;
        message?: string;
    }> => {
        try {
            const res = await AppConfig.api.get(`${AppConfig.routes.addresses}/${id}`);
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
    create: async (data: {
        recipientName: string;
        address: string;
        phone: string;
        isDefault?: boolean;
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
            console.error("Lỗi thêm địa chỉ:", error.response?.data || error.message);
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
            console.error("Lỗi cập nhật địa chỉ:", error.response?.data || error.message);
            return {
                success: false,
                data: null,
                message: error.response?.data?.message || "Lỗi khi cập nhật địa chỉ",
            };
        }
    },

    // Xóa địa chỉ
    delete: async (id: string): Promise<{
        success: boolean;
        message?: string;
    }> => {
        try {
            const res = await AppConfig.api.delete(`${AppConfig.routes.addresses}/${id}`);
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

