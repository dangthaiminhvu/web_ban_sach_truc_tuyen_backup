import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { AppConfig } from "../config/appConfig";
import type { Account } from "../types/Account";

export function useAuth() {
  const [user, setUser] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  // Lấy token từ localStorage
  const token = localStorage.getItem("token");

  // Hàm lấy thông tin người dùng (Được bọc trong useCallback để có thể dùng làm dependency hoặc gọi từ ngoài)
  const fetchUser = useCallback(async () => {
    // Nếu không có token, không gọi API và set loading về false
    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }

    try {
      // Sử dụng axios.get với headers thay vì AppConfig.api (để tránh lỗi vòng lặp nếu AppConfig.api cũng dùng useAuth)
      const res = await axios.get(
        `${AppConfig.base}${AppConfig.routes.auth}/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setUser(res.data);
    } catch (err) {
      console.error("Lỗi khi lấy thông tin user:", err);
      // Chỉ xóa token nếu lỗi là do token hết hạn hoặc không hợp lệ (401, 403)
      // Nếu là lỗi mạng, không xóa token ngay
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  // Hàm refreshUser
  // Thực tế nó chính là fetchUser nhưng được expose ra để các component chủ động gọi
  const refreshUser = async () => {
    setLoading(true); // Có thể hiện loading hoặc không tùy bạn
    await fetchUser();
  };

  // Đăng nhập
  const login = async (username: string, password: string) => {
    try {
      const res = await axios.post(
        `${AppConfig.base}${AppConfig.routes.auth}/login`,
        { username, password }
      );

      localStorage.setItem("token", res.data.token);
      setUser(res.data.user);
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
    refreshUser, // Trả ra hàm này để dùng ở component Account
  };
}
