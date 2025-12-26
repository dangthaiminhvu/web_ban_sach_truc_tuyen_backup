import axios from "axios";
import type { AxiosInstance } from "axios";

export const AppConfig = {
  base: import.meta.env.VITE_API_BASE_URL,

  routes: {
    auth: "/auth",
    account: "/accounts",
    books: "/books",
    authors: "/authors",
    publishers: "/publishers",
    bookTypes: "/book-types",
    carts: "/carts",
    cartItems: "/cart-items",
    orders: "/orders",
    orderDetails: "/order-details",
    banners: "/banners",
    vouchers: "/vouchers",
    posts: "/posts",
    uploadUrl: "/cloudinary",
    companies: "/companies",
    branches: "/branches",
    distributors: "/distributors",
    review: "/reviews",
    voucher: "/vouchers",
    roles: "/roles",
    banner: "/banners",
    bookCovers: "/book-covers",
    dashboards: "/dashboards",
    accountVouchers: "account-vouchers",
    logs: "/logs",
    addresses: "/addresses",
    payments: "/payments",
    shippingMethods: "/shipping-methods",
  },

  // Tạo instance axios dùng chung
  api: (() => {
    // Ưu tiên lấy từ biến môi trường, nếu không có mới dùng localhost (để vẫn chạy được ở máy cá nhân)
    const apiBaseUrl =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

    const instance: AxiosInstance = axios.create({
      baseURL: apiBaseUrl,
      headers: { "Content-Type": "application/json" },
    });

    // Thêm token từ localStorage nếu có
    instance.interceptors.request.use((config) => {
      const token = localStorage.getItem("token");
      if (token) config.headers.Authorization = `Bearer ${token}`;
      return config;
    });

    return instance;
  })(),
};
