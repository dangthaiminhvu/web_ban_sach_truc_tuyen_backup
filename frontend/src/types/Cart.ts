import type { Account } from "./Account";
import type { CartItem } from "./CartItem";

export interface Cart {
  _id: string;
  accountId: string | Account;
  totalAmount: number;
  createdAt?: string;
  updatedAt?: string;
  items?: CartItem[];
}
