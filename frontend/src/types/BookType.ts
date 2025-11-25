export interface BookType {
  _id: string;
  name: string;
  parent?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
