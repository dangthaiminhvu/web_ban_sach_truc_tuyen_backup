import type { Role } from "./Role";

export interface Account {
  _id: string;
  username: string;
  role: Role; // thay vì string
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  email?: string;
  phone?: string;
  address?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  avatarUrl?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}
