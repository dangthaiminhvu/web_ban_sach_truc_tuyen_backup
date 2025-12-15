import type { Account } from "./Account";
import type { OrderDetail } from "./OrderDetail";
import type { Voucher } from "./Voucher";

export interface Order {
  _id: string;
  accountId: string | Account;
  customer: {
    id: string;
    name: string;
  };
  orderDate: string;

  subTotal: number; // Tổng tiền hàng (trước khi giảm)
  discountAmount: number; // Số tiền được giảm
  totalAmount: number; // Tổng tiền thanh toán (subTotal - discountAmount)

  // Backend lưu voucherId (ref tới bảng Voucher gốc)
  voucherId?: string | Voucher;

  status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
  shippingAddress: string;
  paymentMethod: "CASH" | "CREDIT_CARD" | "BANK_TRANSFER";

  isDeleted?: boolean; // Trạng thái xóa mềm
  deletedAt?: string;

  createdAt?: string;
  updatedAt?: string;

  orderDetails: OrderDetail[];
}

// Interface riêng cho dữ liệu gửi lên khi tạo đơn (Payload)
// Vì khi tạo đơn ta gửi accountVoucherId (id trong ví) chứ không phải voucherId (id gốc)
export interface CreateOrderPayload {
  accountId?: string;
  customer: {
    id: string;
    name: string;
  };
  shippingAddress: string;
  paymentMethod: string;
  orderDetails: {
    bookId: string;
    quantity: number;
    price?: number;
  }[];
  status?: string;
  fromCart?: boolean; // cái này là để biết admin hay là user đang tạo
  // Quan trọng: ID của voucher trong ví người dùng (AccountVoucher)
  accountVoucherId?: string | null;
}
