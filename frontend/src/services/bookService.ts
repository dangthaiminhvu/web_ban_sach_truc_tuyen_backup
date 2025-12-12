import { AppConfig } from "../config/appConfig";
import type { Book } from "../types/Book";

export const bookService = {
  getAll: async (): Promise<{
    success: boolean;
    data: Book[];
    message?: string;
  }> => {
    const res = await AppConfig.api.get(AppConfig.routes.books);
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  get: async (
    page = 0,
    pageSize = 10,
    filters?: {
      search?: string;
      authorName?: string;
      publisherName?: string;
      bookTypeName?: string;
      bookCoverName?: string;
      language?: string;
      translator?: string;
      size?: string;
      minPageNumber?: number;
      maxPageNumber?: number;
      minWeight?: number;
      maxWeight?: number;
      minPrice?: number;
      maxPrice?: number;
      minOldPrice?: number;
      maxOldPrice?: number;
      minDiscount?: number;
      maxDiscount?: number;
      minAverageRating?: number;
      maxAverageRating?: number;
      minQuantity?: number;
      maxQuantity?: number;
      minSoldCount?: number;
      maxSoldCount?: number;
    },
    sort?: string
  ): Promise<{ success: boolean; data: Book[]; totalCount: number }> => {
    let query = `?page=${page}&pageSize=${pageSize}`;
    if (sort) {
      query += `&sort=${sort}`;
    }
    if (filters) {
      for (const key in filters) {
        const value = filters[key as keyof typeof filters];
        if (value !== undefined && value !== null && value !== "") {
          query += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        }
      }
    }

    const res = await AppConfig.api.get(`${AppConfig.routes.books}${query}`);

    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
      totalCount: res.data.totalCount ?? 0,
    };
  },

  getListForFilter: async (): Promise<{ _id: string; title: string }[]> => {
    try {
      const res = await AppConfig.api.get(
        `${AppConfig.routes.books}/list-filter`
      );
      return res.data?.data || []; // backend trả [{ _id, title }]
    } catch (err) {
      console.error("Lỗi lấy danh sách sách cho filter:", err);
      return [];
    }
  },

  getById: async (
    id: string
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.get(`${AppConfig.routes.books}/${id}`);
    return { success: true, data: res.data };
  },

  getByType: async (
    typeSlug: string,
    sort: "latest" | "top" = "latest",
    limit: number = 10
  ): Promise<{ success: boolean; data: Book[]; message?: string }> => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.books}/by-type/${typeSlug}?sort=${sort}&limit=${limit}`
    );
    return {
      success: true,
      data: Array.isArray(res.data?.data) ? res.data.data : [],
    };
  },

  getByParentType: async (parentTypeSlug: string, limit = 12) => {
    const res = await AppConfig.api.get(
      `${AppConfig.routes.books}/by-parent-type/${parentTypeSlug}?limit=${limit}`
    );
    return res.data; // { success, data, count, message? }
  },

  create: async (
    data: Partial<Book>
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.post(AppConfig.routes.books, data);
    return { success: true, data: res.data.data || res.data };
  },

  update: async (
    id: string,
    data: Partial<Book>
  ): Promise<{ success: boolean; data: Book; message?: string }> => {
    const res = await AppConfig.api.put(
      `${AppConfig.routes.books}/${id}`,
      data
    );
    return { success: true, data: res.data.data || res.data };
  },

  delete: async (
    id: string
  ): Promise<{ success: boolean; message?: string }> => {
    const res = await AppConfig.api.delete(`${AppConfig.routes.books}/${id}`);
    return { success: true, message: res.data.message };
  },
};
