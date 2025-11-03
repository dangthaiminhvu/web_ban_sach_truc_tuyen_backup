import { AppConfig } from "../config/appConfig";
import type { Branch } from "../types/Branch";

const API = AppConfig.api;
const ROUTE = AppConfig.routes.branches;

export const branchService = {
  /** 🔹 Lấy tất cả chi nhánh */
  getAll: async (): Promise<{ success: boolean; data: Branch[] }> => {
    const res = await API.get(ROUTE);
    return res.data;
  },

  /** 🔹 Lấy chi nhánh theo ID */
  getById: async (id: string): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.get(`${ROUTE}/${id}`);
    return res.data;
  },

  /** 🔹 Tạo chi nhánh mới */
  create: async (
    data: Partial<Branch>
  ): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.post(ROUTE, data);
    return res.data;
  },

  /** 🔹 Cập nhật chi nhánh */
  update: async (
    id: string,
    data: Partial<Branch>
  ): Promise<{ success: boolean; data: Branch }> => {
    const res = await API.put(`${ROUTE}/${id}`, data);
    return res.data;
  },

  /** 🔹 Xóa chi nhánh */
  delete: async (
    id: string
  ): Promise<{ success: boolean; message: string }> => {
    const res = await API.delete(`${ROUTE}/${id}`);
    return res.data;
  },
};
