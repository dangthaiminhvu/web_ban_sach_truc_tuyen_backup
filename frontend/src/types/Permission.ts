// src/types/Permission.ts
export interface Permission {
  resource: string; // ví dụ: "accounts", "books", "admin_panel"
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}
