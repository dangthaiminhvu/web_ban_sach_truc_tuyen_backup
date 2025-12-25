import type { Author } from "./Author";
import type { BookCover } from "./BookCover";
import type { BookType } from "./BookType";
import type { Publisher } from "./Publisher";

export interface Book {
  _id: string;
  title: string;
  language: string;
  bookTypeId: string;
  publisherId: string;
  authorId: string;
  translator?: string;
  description: string;
  size: string;
  pageNumber: number;
  weight: number;
  bookCoverId: string;
  coverImageUrl: string;
  reviewImageUrls?: string[];
  averageRating: number;
  tags?: string[];
  quantity: number;
  soldCount?: number;

  price: number; // Giá hiện tại
  oldPrice?: number; // Giá gốc (nếu có)
  discount?: number; // Phần trăm giảm giá (nếu có)

  // Quan hệ mở rộng (nếu cần)
  bookType?: BookType;
  publisher?: Publisher;
  author?: Author;
  bookCover?: BookCover;

  isDeleted?: boolean;
  deletedAt?: string;
}
