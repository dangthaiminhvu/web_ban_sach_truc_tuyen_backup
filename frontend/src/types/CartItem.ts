import type { Book } from "./Book";

export interface CartItem {
  _id: string;
  cartId: string;
  bookId: string;
  book: Book;
  quantity: number;
  price: number;
  createdAt?: string;
  updatedAt?: string;
}
