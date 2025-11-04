export interface Post {
  _id: string;
  title: string;
  slug?: string;
  content?: string;
  thumbnailUrl?: string;
  authorId?: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt?: string;
  updatedAt?: string;
}
