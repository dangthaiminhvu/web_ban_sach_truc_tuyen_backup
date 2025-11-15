// src/hooks/useAuth.ts
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { AppConfig } from "../config/appConfig";
import type { Account } from "../types/Account"; // dùng Account mới

export function useAuth() {
  const [user, setUser] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  // Lấy token từ localStorage
  const token = localStorage.getItem("token");

  // Lấy thông tin người dùng
  const fetchUser = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(
        `${AppConfig.base}${AppConfig.routes.auth}/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setUser(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi lấy thông tin user:", err);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Đăng nhập
  const login = async (username: string, password: string) => {
    try {
      const res = await axios.post(
        `${AppConfig.base}${AppConfig.routes.auth}/login`,
        {
          username,
          password,
        }
      );

      localStorage.setItem("token", res.data.token);
      setUser(res.data.user); // phải là Account có role + permissions
      return { success: true, user: res.data.user };
    } catch (err: any) {
      return {
        success: false,
        message: err.response?.data?.error || "Đăng nhập thất bại",
      };
    }
  };

  // Đăng xuất
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return {
    user,
    loading,
    isLoggedIn: !!user,
    login,
    logout,
  };
}
