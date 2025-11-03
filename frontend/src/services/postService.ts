import { AppConfig } from "../config/appConfig";
import type { Post } from "../types/Post";

export const postService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Post[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.posts);
    return {
      success: res.data?.success ?? true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      message: res.data?.message,
    };
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Post; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.posts}/${id}`);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  create: async (
    data: Partial<Post>
  ): Promise<{ success: boolean; data: Post; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.posts, data);
    return {
      success: res.data?.success ?? true,
      data: res.data.data || res.data,
      message: res.data?.message,
    };
  },

  update: async (
    id: string,
    data: Partial<Post>
  ): Promise<{ success: boolean; data: Post; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.posts}/${id}`,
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
    const res = await AppConfig.api.delete(`${AppConfig.routes.posts}/${id}`);
    return {
      success: res.data?.success ?? true,
      message: res.data?.message,
    };
  },
};
