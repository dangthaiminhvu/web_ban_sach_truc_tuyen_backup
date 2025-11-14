// src/types/Role.ts
import type { Permission } from "./Permission";

export interface Role {
  _id?: string;
  name: string; // ví dụ: "ADMIN", "MANAGER"
  permissions: Permission[];
}
