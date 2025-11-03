import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  CircularProgress,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import type { Account } from "../../../types/Account";
import { AppConfig } from "../../../config/appConfig";

const UserDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    setLoading(true);
    try {
      const res = await AppConfig.api.get(`/accounts/${id}`);
      if (res.data.success) {
        setUser(res.data.data);
      } else {
        setError(res.data.message || "Không thể lấy thông tin user");
      }
    } catch (err: any) {
      setError(err.message || "Lỗi server");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const res = await AppConfig.api.put(`/accounts/${id}`, user);
      if (res.data.success) {
        setUser(res.data.data);
        alert("Cập nhật thành công!");
      } else {
        alert(res.data.message || "Cập nhật thất bại");
      }
    } catch (err: any) {
      alert(err.message || "Lỗi server");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box textAlign="center" mt={4}>
        <Typography color="error">{error}</Typography>
        <Button onClick={() => navigate(-1)} sx={{ mt: 2 }}>
          Quay lại
        </Button>
      </Box>
    );
  }

  if (!user) return null;

  return (
    <Box p={2}>
      <Typography variant="h5" mb={2}>
        Chi tiết thành viên: {user.username}
      </Typography>

      <Paper sx={{ p: 2 }}>
        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Username"
            value={user.username}
            disabled
            fullWidth
          />

          <TextField
            label="Họ tên"
            value={`${user.firstName || ""} ${user.lastName || ""}`}
            onChange={(e) => {
              const [firstName, ...lastName] = e.target.value.split(" ");
              setUser({ ...user, firstName, lastName: lastName.join(" ") });
            }}
            fullWidth
          />

          <TextField
            label="Email"
            value={user.email || ""}
            onChange={(e) => setUser({ ...user, email: e.target.value })}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel>Role</InputLabel>
            <Select
              value={user.role}
              label="Role"
              onChange={(e) =>
                setUser({ ...user, role: e.target.value as Account["role"] })
              }
              disabled
            >
              <MenuItem value="USER">USER</MenuItem>
              <MenuItem value="MANAGER">MANAGER</MenuItem>
              <MenuItem value="ADMIN">ADMIN</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={user.status}
              label="Status"
              onChange={(e) =>
                setUser({
                  ...user,
                  status: e.target.value as Account["status"],
                })
              }
            >
              <MenuItem value="ACTIVE">ACTIVE</MenuItem>
              <MenuItem value="SUSPENDED">SUSPENDED</MenuItem>
              <MenuItem value="DELETED">DELETED</MenuItem>
            </Select>
          </FormControl>

          <TextField
            label="Số điện thoại"
            value={user.phone || ""}
            onChange={(e) => setUser({ ...user, phone: e.target.value })}
            fullWidth
          />

          <TextField
            label="Địa chỉ"
            value={user.address || ""}
            onChange={(e) => setUser({ ...user, address: e.target.value })}
            fullWidth
          />

          <Box display="flex" gap={2} mt={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
            <Button variant="outlined" onClick={() => navigate(-1)}>
              Quay lại
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default UserDetail;
