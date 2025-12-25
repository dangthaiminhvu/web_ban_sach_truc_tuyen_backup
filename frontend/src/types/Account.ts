import type { Address } from "./Address";
import type { Role } from "./Role";

export interface Account {
  _id: string;
  username: string;
  role: Role;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  email?: string;
  phone?: string;
  addresses?: Address[];
  gender?: "MALE" | "FEMALE" | "OTHER";
  avatarUrl?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}
