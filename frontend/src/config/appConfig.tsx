import axios from "axios";
import type { AxiosInstance } from "axios";

export const AppConfig = {
  base: "http://localhost:5000/api",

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
    payment: "/payments",
    shippingMethods: "/shipping-methods",
  },

  // Tạo instance axios dùng chung
  api: (() => {
    const instance: AxiosInstance = axios.create({
      baseURL: "http://localhost:5000/api",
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
