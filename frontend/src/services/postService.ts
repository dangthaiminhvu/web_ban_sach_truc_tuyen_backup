import { AppConfig } from "../config/appConfig";
import type { Post } from "../types/Post";

export const postService = {
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      title?: string;
      slug?: string;
      status?: string;
      type?: string;
      authorName?: string;
      minCreatedAt?: string;
      maxCreatedAt?: string;
      minUpdatedAt?: string;
      maxUpdatedAt?: string;
    }
  ): Promise<{ success: boolean; data: Post[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;

    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          // Thêm String(value) để đảm bảo không lỗi khi encode
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(
            String(value)
          )}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.posts}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách bài viết trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      title?: string;
      slug?: string;
      status?: string;
      type?: string;
      authorName?: string;
      minCreatedAt?: string;
      maxCreatedAt?: string;
      minUpdatedAt?: string;
      maxUpdatedAt?: string;
    }
  ): Promise<{ success: boolean; data: Post[]; totalCount: number }> => {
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
      `${AppConfig.routes.posts}/trash/deleted${query}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục bài viết
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Post; message?: string }> => {
    const res = await AppConfig.api.patch(
      `${AppConfig.routes.posts}/restore/${id}`
    );
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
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
};
