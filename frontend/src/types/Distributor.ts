import type { Company } from "./Company";

export interface Distributor {
  _id: string;
  companyId: string;
  company: Company;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  contactPerson?: string;
  status: string;
}
