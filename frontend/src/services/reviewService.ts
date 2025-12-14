import type { Review } from "../types/Review";
import { AppConfig } from "../config/appConfig";

const REVIEW_URL = AppConfig.routes.review; // "/reviews"

export const reviewService = {
  // Lấy danh sách đánh giá phân trang
  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      comment?: string;
      bookTitle?: string;
      accountName?: string;
      minRating?: number;
      maxRating?: number;
      minCreatedAt?: string;
      maxCreatedAt?: string;
      minUpdatedAt?: string;
      maxUpdatedAt?: string;
    }
  ): Promise<{ success: boolean; data: Review[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${REVIEW_URL}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Lấy danh sách đánh giá trong thùng rác
  getTrash: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      comment?: string;
      bookTitle?: string;
      accountName?: string;
      minRating?: number;
      maxRating?: number;
      minCreatedAt?: string;
      maxCreatedAt?: string;
      minUpdatedAt?: string;
      maxUpdatedAt?: string;
    }
  ): Promise<{ success: boolean; data: Review[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }
    const res = await AppConfig.api.get(`${REVIEW_URL}/trash/deleted${query}`);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  // Khôi phục đánh giá
  restore: async (
    id: string
  ): Promise<{ success: boolean; data?: Review; message?: string }> => {
    const res = await AppConfig.api.patch(`${REVIEW_URL}/restore/${id}`);
    return {
      success: res.data?.success ?? true,
      data: res.data?.data,
      message: res.data?.message,
    };
  },

  // Lấy chi tiết 1 đánh giá
  getById: async (id: string) => {
    const res = await AppConfig.api.get(`${REVIEW_URL}/${id}`);
    return res.data; // { success, data }
  },

  // Lấy đánh giá theo sách
  getByBook: async (bookId: string) => {
    const res = await AppConfig.api.get(`${REVIEW_URL}/book/${bookId}`);
    return res.data;
  },

  // Lấy đánh giá theo người dùng
  getByAccount: async (accountId: string) => {
    const res = await AppConfig.api.get(`${REVIEW_URL}/account/${accountId}`);
    return res.data;
  },

  // Tạo mới đánh giá
  create: async (
    data: Pick<Review, "bookId" | "accountId" | "rating" | "comment">
  ) => {
    const res = await AppConfig.api.post(REVIEW_URL, data);
    return res.data;
  },

  // Cập nhật đánh giá
  update: async (
    id: string,
    data: Partial<Pick<Review, "rating" | "comment">>
  ) => {
    const res = await AppConfig.api.put(`${REVIEW_URL}/${id}`, data);
    return res.data; // { success, message, data }
  },

  // Xóa đánh giá
  delete: async (id: string) => {
    const res = await AppConfig.api.delete(`${REVIEW_URL}/${id}`);
    return res.data; // { success, message }
  },
};
