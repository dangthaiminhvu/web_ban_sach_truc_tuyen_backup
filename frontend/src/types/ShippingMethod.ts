export interface ShippingMethod {
  _id: string;
  name: string;
  price: number;
  description?: string;
  estimatedDeliveryTime?: string; // Ví dụ: "2-3 ngày"

  isActive: boolean;
  isDeleted?: boolean;
  deletedAt?: string | null;

  createdAt?: string;
  updatedAt?: string;
}

// Payload khi tạo mới/cập nhật (bỏ _id và các trường system)
export interface ShippingMethodPayload {
  name: string;
  price: number;
  description?: string;
  estimatedDeliveryTime?: string;
  isActive?: boolean;
}

// Filter khi gọi API get list
export interface ShippingMethodFilter {
  isActive?: boolean | string; // Có thể gửi "true"/"false" từ query param
  search?: string;
}
