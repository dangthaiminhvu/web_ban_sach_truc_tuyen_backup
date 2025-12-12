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

  getBySlug: async (
    slug: string
  ): Promise<{ success: boolean; data: Post; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.posts}/slug/${slug}`
    );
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

  get: async (
    page = 0,
    pageSize = 10,
    filters?: any
  ): Promise<{ success: boolean; data: Post[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        if (filters[key])
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            filters[key]
          )}`;
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.posts}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },
};
