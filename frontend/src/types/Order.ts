import type { Account } from "./Account";
import type { OrderDetail } from "./OrderDetail";
import type { Voucher } from "./Voucher";
import type { ShippingMethod } from "./ShippingMethod";

export interface Order {
  _id: string;
  accountId: string | Account;
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  orderDate: string;

  subTotal: number; // Tổng tiền hàng
  discountAmount: number; // Tiền giảm giá

  shippingFee?: number;
  shippingMethodId?: string | ShippingMethod;

  totalAmount: number; // Tổng thanh toán cuối cùng

  voucherId?: string | Voucher;
  note?: string;

  status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
  paymentMethod: "CASH" | "BANK_TRANSFER";

  isDeleted?: boolean;
  deletedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  orderDetails: OrderDetail[];
}

// Interface Payload gửi lên khi tạo đơn (Cập nhật để khớp Model backend)
export interface CreateOrderPayload {
  accountId: string;

  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;

  paymentMethod: string;

  subTotal: number;
  discountAmount: number;
  totalAmount: number;
  voucherId?: string | null;

  orderDetails: {
    bookId: string;
    quantity: number;
    price?: number;
  }[];

  status?: string;
  fromCart?: boolean;
}
