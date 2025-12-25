export interface Log {
  _id: string;
  level: "info" | "warn" | "error";
  message: string;
  userId?: string | null; // ObjectId, có thể null
  meta?: Record<string, any>; // object tự do
  createdAt?: string;
  updatedAt?: string;
}
