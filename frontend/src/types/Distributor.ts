export interface Distributor {
  _id: string;
  companyId?: { _id: string; name: string };
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  status: string;
}
