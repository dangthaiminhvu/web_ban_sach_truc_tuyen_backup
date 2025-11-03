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
  bookCover: "Hardcover" | "Paperback" | string;
  coverImageUrl: string;
  reviewImageUrls?: string[];
  averageRating: number;
  tag?: string;
  quantity: number;

  price: number; // Giá hiện tại
  oldPrice?: number; // Giá gốc (nếu có)
  discount?: number; // Phần trăm giảm giá (nếu có)

  // Quan hệ mở rộng (nếu cần)
  bookType?: {
    id: string;
    name: string;
  };
  publisher?: {
    id: string;
    name: string;
  };
  author?: {
    id: string;
    name: string;
  };
}
