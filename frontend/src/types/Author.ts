export interface Author {
  _id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  dateOfBirth?: string; // backend kiểu Date, frontend dùng string
  email?: string;
  address?: string;
  gender?: "MALE" | "FEMALE" | "OTHER";
  createdAt?: string;
  updatedAt?: string;
}
