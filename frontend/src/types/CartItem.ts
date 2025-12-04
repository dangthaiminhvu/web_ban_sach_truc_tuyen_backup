import type { Book } from "./Book";
import type { Cart } from "./Cart";

export interface CartItem {
  _id: string;
  cartId: string | Cart;
  bookId: string | Book;
  book?: Book; // Quan hệ mở rộng khi populate
  quantity: number;
  price: number;
  createdAt?: string;
  updatedAt?: string;
}

