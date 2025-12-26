import { AppConfig } from "../config/appConfig";
import type { PaymentCheckResponse } from "../types/Payment";

const PAYMENT_URL = AppConfig.routes.payments;

// Interface cho bộ lọc giao dịch (khớp với Backend query)
export interface TransactionFilters {
  search?: string;
  minAmount?: number;
  maxAmount?: number;
  gateway?: string;
}

export const paymentService = {
  /**
   * Lấy danh sách giao dịch cho Admin
   * Gọi API: GET /api/payment/admin/all
   */
  get: async (
    page: number,
    limit: number,
    filters: TransactionFilters = {}
  ) => {
    try {
      // Chuyển đổi object filters thành query params
      const res = await AppConfig.api.get(`${PAYMENT_URL}/admin/all`, {
        params: {
          page,
          limit,
          ...filters,
        },
      });
      return res.data; // Trả về { success: true, data: [...], totalCount: number }
    } catch (err: any) {
      console.error("paymentService.get all transactions error:", err);
      throw err;
    }
  },

  /**
   * Kiểm tra trạng thái thanh toán của đơn hàng (Dùng cho khách hàng/polling)
   * Gọi API: GET /api/payment/check-status/:orderId
   */
  checkPaymentStatus: async (
    orderId: string
  ): Promise<PaymentCheckResponse> => {
    try {
      const res = await AppConfig.api.get(
        `${PAYMENT_URL}/check-status/${orderId}`
      );
      return res.data;
    } catch (err: any) {
      console.error(
        `paymentService.checkPaymentStatus(${orderId}) error:`,
        err.response || err.message
      );
      throw err;
    }
  },

  /**
   * Lấy danh sách phương thức thanh toán
   */
  getPaymentMethods: async () => {
    try {
      const res = await AppConfig.api.get(`${PAYMENT_URL}/methods`);
      return res.data;
    } catch (err: any) {
      console.error("Lỗi lấy danh sách phương thức thanh toán:", err);
      return [];
    }
  },
};
