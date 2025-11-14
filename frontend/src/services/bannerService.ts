import type { Banner } from "../types/Banner";
import { AppConfig } from "../config/appConfig";

const BANNER_URL = AppConfig.routes.banner; // ví dụ: "/banners"

export const bannerService = {
  // 📘 Lấy danh sách banner (phân trang + filter)
  getAll: async (
    page: number = 1,
    limit: number = 20,
    position?: string,
    isActive?: boolean
  ) => {
    const params: Record<string, any> = { page, limit };
    if (position) params.position = position;
    if (typeof isActive === "boolean") params.isActive = isActive;

    const res = await AppConfig.api.get(BANNER_URL, { params });
    return res.data; // { success, page, limit, total, totalPages, data }
  },

  // 📘 Lấy chi tiết 1 banner
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${BANNER_URL}/${id}`);
    return res.data; // { success, data }
  },

  // 📘 Tạo banner mới
  create: async (data: Partial<Banner>) => {
    const res = await AppConfig.api.post(BANNER_URL, data);
    return res.data;
  },

  // 📘 Cập nhật banner
  update: async (id: string, data: Partial<Banner>) => {
    const res = await AppConfig.api.put(`${BANNER_URL}/${id}`, data);
    return res.data;
  },

  // 📘 Xóa banner
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${BANNER_URL}/${id}`);
    return res.data;
  },
};
