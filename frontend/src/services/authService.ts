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

export interface ResetPasswordData {
  email: string;
  code: string;
  newPassword?: string;
}

export interface RequestChangePasswordData {
  currentPassword: string;
}

export interface ConfirmChangePasswordData {
  code: string;
  newPassword: string;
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

  getMe: async (): Promise<Account | null> => {
    try {
      const res = await AppConfig.api.get(`${AUTH_URL}/me`);
      const user: Account = res.data;
      localStorage.setItem("user", JSON.stringify(user));
      return user;
    } catch (err) {
      console.error("Lỗi khi fetch user:", err);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      return null;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },

  forgotPassword: async (email: string) => {
    const res = await axios.post(
      `${AppConfig.base}${AUTH_URL}/forgot-password`,
      { email }
    );
    return res.data;
  },

  resetPassword: async (data: ResetPasswordData) => {
    const res = await axios.post(
      `${AppConfig.base}${AUTH_URL}/reset-password`,
      data
    );
    return res.data;
  },

  requestChangePassword: async (data: RequestChangePasswordData) => {
    const res = await AppConfig.api.post(
      `${AUTH_URL}/request-change-password`,
      data
    );
    return res.data;
  },

  confirmChangePassword: async (data: ConfirmChangePasswordData) => {
    const res = await AppConfig.api.post(
      `${AUTH_URL}/confirm-change-password`,
      data
    );
    return res.data;
  },

  // THÊM 1: Gửi mã xác minh tài khoản (isVerified)
  sendVerifyOtp: async () => {
    const res = await AppConfig.api.post(`${AUTH_URL}/send-verify-otp`);
    return res.data;
  },

  // THÊM 2: Xác nhận mã để kích hoạt isVerified: true
  verifyAccount: async (code: string) => {
    const res = await AppConfig.api.post(`${AUTH_URL}/verify-account`, {
      code,
    });
    return res.data;
  },

  findAccount: async (email: string) => {
    const res = await axios.post(`${AppConfig.base}${AUTH_URL}/find-account`, {
      email,
    });
    return res.data;
  },
};
