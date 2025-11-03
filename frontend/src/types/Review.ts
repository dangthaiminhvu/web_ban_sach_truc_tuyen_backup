import type { Account } from "./Account";
import type { Book } from "./Book";

export interface Review {
  _id: string;
  bookId: string | Pick<Book, "_id" | "title">;
  accountId: string | Pick<Account, "_id" | "firstName" | "lastName">;
  rating: number;
  comment?: string;
  createdAt: string; // ISO date string
}
