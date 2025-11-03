export interface Account {
  _id: string;
  username: string;
  role: "USER" | "MANAGER" | "ADMIN";
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string; // hoặc Date, nhưng thường từ API trả về là string ('''0w0)
  email?: string;
  phone?: string;
  address?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  avatarUrl?: string;
  isVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}
