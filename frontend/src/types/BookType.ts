export interface BookType {
  _id: string;
  name: string;
  parent?: string | null;
  slug: string;
  createdAt?: string;
  updatedAt?: string;
}
