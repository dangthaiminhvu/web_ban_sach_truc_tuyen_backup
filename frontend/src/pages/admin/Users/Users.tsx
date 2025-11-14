import React, { useEffect, useState } from "react";
import {
  Box,
  Stack,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
} from "@mui/material";
import type { Account } from "../../../types/Account";
import { accountService } from "../../../services/accountService";
import { Link } from "react-router-dom";
import AddUser from "./components/AddUserModal";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { Eye } from "lucide-react";

const AdminUsers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role.name : "";

  const [users, setUsers] = useState<Account[]>([]);
  const [loading, setLoading] = useState(false);
  const [roleFilter] = useState<string>("");
  const [statusFilter] = useState<string>("");
  const [openAddUser, setOpenAddUser] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await accountService.getAll(1, 100, roleFilter, statusFilter);
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter, statusFilter]);

  const handleDeleteSelected = async () => {
    if (!window.confirm("Bạn có chắc muốn xóa các tài khoản đã chọn?")) return;

    // bảo vệ selectedIds
    const ids = Array.isArray(selectedIds) ? selectedIds : [];

    if (ids.length === 0) {
      alert("Chưa có tài khoản nào được chọn.");
      return;
    }

    for (const id of ids) {
      await accountService.delete(id);
    }

    fetchUsers();
    setSelectedIds([]);
  };

  const columns = [
    { id: "username", label: "Username", flex: 1 },
    {
      id: "fullName",
      label: "Họ tên",
      flex: 1,
      renderCell: (params: any) =>
        `${params.row.firstName || ""} ${params.row.lastName || ""}`,
    },
    { id: "email", label: "Email", flex: 1 },
    {
      id: "role",
      label: "Role",
      renderCell: (params: any) => params.row.role?.name || "", // lấy tên role
    },
    { id: "status", label: "Trạng thái" },
    {
      id: "createdAt",
      label: "Ngày tạo",
      renderCell: (params: any) =>
        new Date(params.row.createdAt).toLocaleDateString(),
    },
    {
      id: "actions",
      label: "Chi tiết",
      renderCell: (params: any) => (
        <IconButton
          component={Link}
          to={`/admin/users/${params.row._id}`}
          color="primary"
          size="small"
        >
          <Eye size={18} />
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
        <h2>Danh sách thành viên</h2>
        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setOpenAddUser(true)}
            >
              Thêm thành viên
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
            >
              Xóa thành viên
            </Button>
          </Stack>
        )}
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <CustomDataGrid
          rows={users} // hoặc books/authors
          columns={columns} // bắt buộc là 'columns'
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
          getRowId={(row) => row._id}
        />
      )}

      <Dialog
        open={openAddUser}
        onClose={() => setOpenAddUser(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Thêm thành viên mới</DialogTitle>
        <DialogContent>
          <AddUser
            onClose={() => setOpenAddUser(false)}
            onSuccess={fetchUsers}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default AdminUsers;
