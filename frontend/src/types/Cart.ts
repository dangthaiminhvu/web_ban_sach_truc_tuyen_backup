import type { Account } from "./Account";

export interface Cart {
  _id: string;
  accountId: string | Account;
  totalAmount: number;
  createdAt?: string;
  updatedAt?: string;
}

