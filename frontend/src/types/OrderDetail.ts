import type { Book } from "./Book";

export interface OrderDetail {
  _id?: string;
  orderId?: string;
  bookId: string;
  book?: Book; // Quan hệ mở rộng
  quantity: number;
  price: number; // giá 1 đơn vị
}
