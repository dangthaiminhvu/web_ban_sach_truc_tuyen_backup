export interface Company {
  _id: string;
  name: string;
  taxCode?: string;
  description?: string;
  storeAddress?: string;
  mainPhone?: string;
  mainEmail?: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  updatedAt?: string;
}
