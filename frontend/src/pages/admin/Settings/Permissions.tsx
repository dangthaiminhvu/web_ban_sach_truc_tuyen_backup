import React, { useEffect, useState } from "react";
import {
  Box,
  Stack,
  Button,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { accountService } from "../../../services/accountService";
import type { Account } from "../../../types/Account";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { Pencil } from "lucide-react";

const Permissions: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [users, setUsers] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openRoleModal, setOpenRoleModal] = useState(false);
  const [newRole, setNewRole] = useState<"USER" | "MANAGER" | "ADMIN">("USER");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await accountService.getAll(1, 100);
      if (res.success) setUsers(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenModal = (ids?: string[]) => {
    if (ids && ids.length > 0) {
      setSelectedIds(ids);
    } else if (selectedIds.length === 0) {
      alert("Vui lòng chọn ít nhất một người dùng để cập nhật quyền.");
      return;
    }
    setOpenRoleModal(true);
  };

  const handleUpdateRole = async () => {
    try {
      setLoading(true);
      await Promise.all(
        selectedIds.map((id) => accountService.update(id, { role: newRole }))
      );
      setOpenRoleModal(false);
      setSelectedIds([]);
      fetchUsers();
    } catch (err) {
      console.error("Lỗi cập nhật quyền:", err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { id: "username", label: "Tên đăng nhập", flex: 1 },
    {
      id: "fullName",
      label: "Họ tên",
      flex: 1,
      renderCell: (params: any) =>
        `${params.row.firstName || ""} ${params.row.lastName || ""}`.trim() ||
        "-",
    },
    { id: "email", label: "Email", flex: 1 },
    { id: "role", label: "Quyền", flex: 0.8 },
    { id: "status", label: "Trạng thái", flex: 0.8 },
    {
      id: "createdAt",
      label: "Ngày tạo",
      flex: 0.8,
      renderCell: (params: any) =>
        new Date(params.row.createdAt).toLocaleDateString(),
    },
    {
      id: "actions",
      label: "Đổi quyền",
      flex: 0.5,
      renderCell: (params: any) => (
        <IconButton
          color="primary"
          size="small"
          onClick={() => handleOpenModal([params.row._id])}
        >
          <Pencil size={18} />
        </IconButton>
      ),
    },
  ];

  return (
    <Box p={2}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <h2>Quản lý quyền thành viên</h2>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="primary"
            onClick={() => handleOpenModal()}
            disabled={selectedIds.length === 0}
          >
            Cập nhật quyền
          </Button>
        )}
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <CustomDataGrid
          rows={users}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          onSelectionChange={setSelectedIds}
          getRowId={(row) => row._id}
        />
      )}

      {/* 🔹 Modal cập nhật quyền */}
      <Dialog open={openRoleModal} onClose={() => setOpenRoleModal(false)}>
        <DialogTitle>Cập nhật quyền người dùng</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Chọn quyền mới</InputLabel>
            <Select
              value={newRole}
              label="Chọn quyền mới"
              onChange={(e) =>
                setNewRole(e.target.value as "USER" | "MANAGER" | "ADMIN")
              }
            >
              <MenuItem value="USER">Người dùng</MenuItem>
              <MenuItem value="MANAGER">Quản lý</MenuItem>
              <MenuItem value="ADMIN">Quản trị viên</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRoleModal(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleUpdateRole}>
            Lưu thay đổi
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Permissions;
