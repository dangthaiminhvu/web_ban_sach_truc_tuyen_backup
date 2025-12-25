import type { Book } from "./Book";

export interface OrderDetail {
  _id?: string;
  orderId?: string;
  bookId: string | Book;

  book?: Book;

  quantity: number;
  price: number;
  productTitle: string;
  productImage?: string;

  createdAt?: string;
  updatedAt?: string;
}
