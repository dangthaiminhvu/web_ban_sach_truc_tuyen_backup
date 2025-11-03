import { AppConfig } from "../config/appConfig";
import type { Company } from "../types/Company";

export const companyService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Company[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.companies);
    return {
      success: res.data?.success ?? true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      message: res.data?.message,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.companies}/${id}`);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  create: async (
    data: Partial<Company>
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.companies, data);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  update: async (
    id: string,
    data: Partial<Company>
  ): Promise<{ success: boolean; data: Company; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.companies}/${id}`,
      data
    );
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(
      `${AppConfig.routes.companies}/${id}`
    );
    return {
      success: res.data?.success ?? true,
      message: res.data?.message,
    };
  },
};
