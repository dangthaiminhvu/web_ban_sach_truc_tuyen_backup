import type { Account } from "./Account";
import type { OrderDetail } from "./OrderDetail";

export interface Order {
  _id: string;
  accountId: string | Account; // ID khách hàng
  customer?: { id: string; name: string }; // Quan hệ mở rộng
  orderDate: string; // ISO date
  totalAmount: number;
  status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
  shippingAddress?: string;
  paymentMethod: "CASH" | "CREDIT_CARD" | "BANK_TRANSFER";

  // timestamps
  createdAt?: string;
  updatedAt?: string;

  // Mở rộng: chi tiết order
  orderDetails: OrderDetail[];
}
