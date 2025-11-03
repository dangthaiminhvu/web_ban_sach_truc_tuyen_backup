export interface Branch {
  _id: string;
  companyId:
    | {
        _id: string;
        name: string;
        taxCode?: string;
      }
    | string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  status: "ACTIVE" | "CLOSED";
  createdAt?: string;
  updatedAt?: string;
}
