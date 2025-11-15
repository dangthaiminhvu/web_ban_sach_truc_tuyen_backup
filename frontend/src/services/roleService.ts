import { AppConfig } from "../config/appConfig";
import type { Permission } from "../types/Permission";

export const roleService = {
  // Lấy tất cả role
  getAll: async () => {
    const res = await AppConfig.api.get(AppConfig.routes.roles);
    return res.data; // { success, data, message }
  },

  // Lấy chi tiết 1 role
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${AppConfig.routes.roles}/${id}`);
    return res.data;
  },

  // Tạo role mới
  create: async (data: { name: string; permissions: Permission[] }) => {
    const res = await AppConfig.api.post(AppConfig.routes.roles, data);
    return res.data;
  },

  // Cập nhật role
  update: async (
    id: string,
    data: { name?: string; permissions?: Permission[] }
  ) => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.roles}/${id}`,
      data
    );
    return res.data;
  },

  // Xóa role
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.roles}/${id}`);
    return res.data;
  },
};
