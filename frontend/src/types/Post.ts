import type { Account } from "./Account";

export interface Post {
  _id: string;
  title: string;
  slug?: string;
  content: string;
  thumbnailUrl?: string;
  authorId: {
    _id: string;
    userName: string;
  };
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt?: string;
  updatedAt?: string;

  author: Account;
}
