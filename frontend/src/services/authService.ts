import axios from "axios";
import { AppConfig } from "../config/appConfig";

// 👇 Dùng route tập trung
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
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
    return { token, user };
  },

  getMe: async () => {
    const res = await AppConfig.api.get(`${AUTH_URL}/me`);
    return res.data;
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};
