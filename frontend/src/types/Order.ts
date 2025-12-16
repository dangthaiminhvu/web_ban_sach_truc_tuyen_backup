import type { Account } from "./Account";
import type { OrderDetail } from "./OrderDetail";
import type { Voucher } from "./Voucher";

export interface Order {
  _id: string;
  accountId: string | Account;

  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;

  orderDate: string;

  subTotal: number;
  discountAmount: number;
  totalAmount: number;

  voucherId?: string | Voucher;

  status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
  paymentMethod: "CASH" | "CREDIT_CARD" | "BANK_TRANSFER";

  isDeleted?: boolean;
  deletedAt?: string;

  createdAt?: string;
  updatedAt?: string;

  orderDetails: OrderDetail[];
}

// Interface Payload gửi lên khi tạo đơn
export interface CreateOrderPayload {
  accountId?: string;

  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  // -------------------------------------------

  paymentMethod: string;

  // OrderDetail gửi lên khi tạo chỉ cần bookId, qty, price (title/img backend tự lấy)
  orderDetails: {
    bookId: string;
    quantity: number;
    price?: number; // Có thể optional vì backend sẽ lấy giá bìa nếu không truyền
  }[];

  status?: string;
  fromCart?: boolean;
  accountVoucherId?: string | null;
}
