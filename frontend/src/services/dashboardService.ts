import { AppConfig } from "../config/appConfig";

export interface DashboardStats {
  revenueToday: number;
  pendingOrders: number;
  newUsers: number;
  lowStockBooks: number;
}

export interface RevenueChartItem {
  _id: string; // Trả về dạng "YYYY-MM-DD" hoặc "YYYY-MM" hoặc "YYYY"
  totalRevenue: number;
  orderCount: number;
}

export interface ChartFilter {
  type: "day" | "month" | "year";
  from?: string; // YYYY-MM-DD
  to?: string; // YYYY-MM-DD
}

export interface TopProduct {
  _id: string;
  title: string;
  coverImageUrl: string;
  price: number;
  quantity: number;
  soldCount: number;
}

export const dashboardService = {
  /**
   * Lấy số liệu thống kê tổng quan (KPI)
   */
  getStats: async (): Promise<{
    success: boolean;
    data: DashboardStats | null;
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.get(
        `${AppConfig.routes.dashboards}/stats`
      );
      return {
        success: res.data?.success ?? true,
        data: res.data?.data || null,
        message: res.data?.message,
      };
    } catch (error: any) {
      return { success: false, data: null, message: error.message };
    }
  },

  /**
   * Lấy dữ liệu biểu đồ doanh thu (Có hỗ trợ lọc cho tính năng Load More)
   */
  getRevenueChart: async (
    filter?: ChartFilter
  ): Promise<{
    success: boolean;
    data: RevenueChartItem[];
    message?: string;
  }> => {
    try {
      // Xây dựng URL với query params
      let url = `${AppConfig.routes.dashboards}/revenue-chart`;

      if (filter) {
        const params = new URLSearchParams();
        params.append("type", filter.type); // "day" | "month" | "year"
        if (filter.from) params.append("from", filter.from);
        if (filter.to) params.append("to", filter.to);

        url += `?${params.toString()}`;
      }

      const res = await AppConfig.api.get(url);

      return {
        success: res.data?.success ?? true,
        data: Array.isArray(res.data?.data) ? res.data.data : [],
        message: res.data?.message,
      };
    } catch (error: any) {
      return { success: false, data: [], message: error.message };
    }
  },

  /**
   * Lấy top 5 sách bán chạy nhất
   */
  getTopProducts: async (): Promise<{
    success: boolean;
    data: TopProduct[];
    message?: string;
  }> => {
    try {
      const res = await AppConfig.api.get(
        `${AppConfig.routes.dashboards}/top-products`
      );

      return {
        success: res.data?.success ?? true,
        data: Array.isArray(res.data?.data) ? res.data.data : [],
        message: res.data?.message,
      };
    } catch (error: any) {
      return { success: false, data: [], message: error.message };
    }
  },
};
