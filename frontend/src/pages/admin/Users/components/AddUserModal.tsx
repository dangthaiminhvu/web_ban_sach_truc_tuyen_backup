// src/pages/admin/Users/AddUserModal.tsx
import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import { AppConfig } from "../../../../config/appConfig";
import { roleService } from "../../../../services/roleService";

interface AddUserModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

const AddUserModal: React.FC<AddUserModalProps> = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({
    username: "",
    password: "",
    email: "",
    firstName: "",
    lastName: "",
    role: "",
    status: "ACTIVE",
  });

  const [loading, setLoading] = useState(false);
  const [roles, setRoles] = useState<{ _id: string; name: string }[]>([]);
  const [roleLoading, setRoleLoading] = useState(true);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  // 🧭 Fetch danh sách roles khi mở modal
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setRoleLoading(true);
        const res = await roleService.getAll();
        if (res.success) {
          setRoles(res.data);
          // chọn mặc định role đầu tiên nếu có
          if (res.data.length > 0) {
            setForm((prev) => ({ ...prev, role: res.data[0]._id }));
          }
        } else {
          setSnackbar({
            open: true,
            message: res.message || "Không lấy được danh sách role",
            severity: "error",
          });
        }
      } catch (err: any) {
        setSnackbar({
          open: true,
          message: err.response?.data?.message || "Lỗi khi tải roles",
          severity: "error",
        });
      } finally {
        setRoleLoading(false);
      }
    };

    fetchRoles();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    console.log("Submitting form:", form);
    try {
      const res = await AppConfig.api.post("/accounts", form);
      if (res.data.success) {
        setSnackbar({
          open: true,
          message: "Tạo user thành công!",
          severity: "success",
        });
        setForm({
          username: "",
          password: "",
          email: "",
          firstName: "",
          lastName: "",
          role: "",
          status: "ACTIVE",
        });
        onSuccess?.();
        onClose();
      }
    } catch (err: any) {
      // Lấy message thật từ backend, fallback sang thông báo chung nếu không có
      const message =
        err.response?.data?.message || err.message || "Lỗi khi tạo user";

      console.error("POST /accounts error:", message); // log ra console để debug

      setSnackbar({
        open: true,
        message, // hiện thông báo chi tiết từ server
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={2}>
      <Paper sx={{ p: 3 }}>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: 16 }}
        >
          <TextField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            required
          />
          <TextField
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <TextField
            label="First Name"
            name="firstName"
            value={form.firstName}
            onChange={handleChange}
          />
          <TextField
            label="Last Name"
            name="lastName"
            value={form.lastName}
            onChange={handleChange}
          />

          {/* Role */}
          <FormControl required>
            <InputLabel>Role</InputLabel>
            <Select
              name="role"
              value={form.role}
              onChange={handleChange}
              disabled={roleLoading}
            >
              {roleLoading ? (
                <MenuItem disabled>
                  <CircularProgress size={20} />
                  &nbsp; Đang tải...
                </MenuItem>
              ) : (
                roles.map((r) => (
                  <MenuItem key={r._id} value={r._id}>
                    {r.name}
                  </MenuItem>
                ))
              )}
            </Select>
          </FormControl>

          {/* Status */}
          <FormControl>
            <InputLabel>Status</InputLabel>
            <Select name="status" value={form.status} onChange={handleChange}>
              <MenuItem value="ACTIVE">ACTIVE</MenuItem>
              <MenuItem value="SUSPENDED">SUSPENDED</MenuItem>
              <MenuItem value="DELETED">DELETED</MenuItem>
            </Select>
          </FormControl>

          <Box display="flex" gap={2} mt={1}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : "Tạo tài khoản"}
            </Button>
            <Button variant="outlined" color="secondary" onClick={onClose}>
              Hủy
            </Button>
          </Box>
        </form>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AddUserModal;
