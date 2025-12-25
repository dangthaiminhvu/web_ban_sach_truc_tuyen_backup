// import { AppConfig } from "../config/appConfig";
// import type { OrderDetail } from "../types/OrderDetail";

// export const orderDetailService = {
//   getByOrder: async (
//     orderId: string
//   ): Promise<{ success: boolean; data: OrderDetail[]; message?: string }> => {
//     const res = await AppConfig.api.get(
//       `${AppConfig.routes.orderDetails}?orderId=${orderId}`
//     );
//     return {
//       success: true,
//       data: Array.isArray(res.data?.data) ? res.data.data : [],
//     };
//   },

//   getById: async (
//     id: string
//   ): Promise<{ success: boolean; data: OrderDetail; message?: string }> => {
//     const res = await AppConfig.api.get(
//       `${AppConfig.routes.orderDetails}/${id}`
//     );
//     return { success: true, data: res.data.data || res.data };
//   },

//   create: async (
//     data: Partial<OrderDetail>
//   ): Promise<{ success: boolean; data: OrderDetail; message?: string }> => {
//     const res = await AppConfig.api.post(AppConfig.routes.orderDetails, data);
//     return { success: true, data: res.data.data || res.data };
//   },

//   update: async (
//     id: string,
//     data: Partial<OrderDetail>
//   ): Promise<{ success: boolean; data: OrderDetail; message?: string }> => {
//     const res = await AppConfig.api.put(
//       `${AppConfig.routes.orderDetails}/${id}`,
//       data
//     );
//     return { success: true, data: res.data.data || res.data };
//   },

//   delete: async (
//     id: string
//   ): Promise<{ success: boolean; message?: string }> => {
//     const res = await AppConfig.api.delete(
//       `${AppConfig.routes.orderDetails}/${id}`
//     );
//     return { success: true, message: res.data.message };
//   },
// };
