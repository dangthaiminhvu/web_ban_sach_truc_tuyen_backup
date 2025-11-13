export interface Voucher {
  _id: string;
  code: string;
  description?: string;

  discountType: "PERCENTAGE" | "FIXED_AMOUNT";
  discountValue: number;

  minOrderAmount?: number;
  maxDiscount?: number;

  startDate?: Date;
  endDate?: Date;

  quantity?: number;
  status?: "ACTIVE" | "EXPIRED" | "DELETED";
  usageLimit?: number;
  usedCount?: number;
  isActive?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}
