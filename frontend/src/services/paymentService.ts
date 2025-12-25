import { AppConfig } from "../config/appConfig";
import type { PaymentCheckResponse } from "../types/Payment";

const PAYMENT_URL = AppConfig.routes.payment;

export const paymentService = {
  /**
   * Kiểm tra trạng thái thanh toán của đơn hàng
   * Gọi API: GET /api/payment/check-status/:orderId
   */
  checkPaymentStatus: async (
    orderId: string
  ): Promise<PaymentCheckResponse> => {
    try {
      const res = await AppConfig.api.get(
        `${PAYMENT_URL}/check-status/${orderId}`
      );
      return res.data; // Trả về { isPaid: boolean, status: string }
    } catch (err: any) {
      console.error(
        `paymentService.checkPaymentStatus(${orderId}) error:`,
        err.response || err.message
      );
      throw err;
    }
  },

  /**
   * (Mở rộng sau này) Lấy danh sách phương thức thanh toán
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
