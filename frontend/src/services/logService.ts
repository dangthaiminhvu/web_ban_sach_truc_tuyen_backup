import { AppConfig } from "../config/appConfig";
import type { Log } from "../types/Log";

const LOG_URL = AppConfig.routes.logs;

const logService = {
  /**
   * Lấy danh sách log (phân trang + filter)
   */
  getAll: async (
    page: number = 1,
    limit: number = 50,
    level?: string,
    userId?: string
  ): Promise<{ success: boolean; data: Log[]; total: number }> => {
    const params: Record<string, any> = { page, limit };

    if (level) params.level = level;
    if (userId) params.userId = userId;

    try {
      const res = await AppConfig.api.get(LOG_URL, { params });
      return res.data;
    } catch (err: any) {
      console.error("logService.getAll error:", err.response || err.message);
      throw err;
    }
  },

  /**
   * Lấy 1 log theo ID
   */
  getById: async (id: string): Promise<{ success: boolean; data: Log }> => {
    try {
      const res = await AppConfig.api.get(`${LOG_URL}/${id}`);
      return res.data;
    } catch (err: any) {
      console.error(
        `logService.getById(${id}) error:`,
        err.response || err.message
      );
      throw err;
    }
  },
};

export default logService;
