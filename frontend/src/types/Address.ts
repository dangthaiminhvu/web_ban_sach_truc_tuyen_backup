import type { Account } from "./Account";

export interface Address {
  _id: string;
  accountId: string | Account;
  recipientName: string;
  address: string;
  phone: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}
