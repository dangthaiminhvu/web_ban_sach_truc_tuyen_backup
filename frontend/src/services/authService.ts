import axios from "axios";
import { AppConfig } from "../config/appConfig";
import type { Account } from "../types/Account";

const AUTH_URL = AppConfig.routes.auth;

export interface RegisterData {
  username: string;
  password: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: "USER" | "MANAGER" | "ADMIN";
}

export interface LoginData {
  username: string;
  password: string;
}

export const authService = {
  register: async (data: RegisterData) => {
    const res = await axios.post(`${AppConfig.base}${AUTH_URL}/register`, data);
    return res.data;
  },

  login: async (data: LoginData) => {
    const res = await axios.post(`${AppConfig.base}${AUTH_URL}/login`, data);
    const { token, user } = res.data;

    // Lưu token + user vào localStorage
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    return { token, user };
  },

  getMe: async (): Promise<Account | null> => {
    try {
      const res = await AppConfig.api.get(`${AUTH_URL}/me`);
      const user: Account = res.data;
      localStorage.setItem("user", JSON.stringify(user));
      return user;
    } catch (err) {
      console.error("❌ Lỗi khi fetch user:", err);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};
