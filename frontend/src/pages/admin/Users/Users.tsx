import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Stack,
  Button,
  CircularProgress,
  Typography,
  Dialog,
  Chip,
  Avatar,
} from "@mui/material";
import type { Account } from "../../../types/Account";
import { accountService } from "../../../services/accountService";
import AddUserModal from "./components/AddUserModal";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { CheckCircle, CircleAlert, Pencil } from "lucide-react";
import { usePermissions } from "../../../hooks/usePermissions";
import theme from "../../../themes/theme";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const AdminUsers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [users, setUsers] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter] = useState<string>("");
  const [statusFilter] = useState<string>("");

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Account | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** 🔹 Lấy danh sách user */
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

  /** 🔹 Xóa các user đã chọn */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các tài khoản đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await accountService.delete(id);
      }
      setUsers((prev) => prev.filter((u) => !selectedIds.includes(u._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "username", label: "Username", flex: 1 },
      {
        id: "fullName",
        label: "Họ tên",
        flex: 1,
        renderCell: (params: any) =>
          `${params.row.firstName || ""} ${params.row.lastName || ""}`,
      },
      { id: "email", label: "Email", flex: 1 },
      { id: "phone", label: "Số điện thoại", flex: 1 },
      { id: "address", label: "Địa chỉ", flex: 1 },
      {
        id: "gender",
        label: "Giới tính",
        renderCell: (params: any) => {
          const genderMap: Record<
            string,
            { label: string; color: "primary" | "info" | "default" }
          > = {
            MALE: { label: "NAM", color: "primary" },
            FEMALE: { label: "NỮ", color: "info" },
            OTHER: { label: "KHÁC", color: "default" },
          };
          const g = params.row.gender;
          if (!g) return null;
          return (
            <Chip
              label={genderMap[g].label}
              color={genderMap[g].color}
              size="small"
              variant="outlined"
              sx={{ minWidth: 80 }}
            />
          );
        },
      },
      {
        id: "role",
        label: "Role",
        renderCell: (params: any) => params.row.role?.name || "",
      },
      {
        id: "status",
        label: "Trạng thái",
        renderCell: (params: any) => {
          const colorMap: Record<string, "success" | "warning" | "default"> = {
            ACTIVE: "success",
            SUSPENDED: "warning",
            DELETED: "default",
          };
          return (
            <Chip
              label={params.row.status}
              color={colorMap[params.row.status] || "default"}
              size="small"
              variant="filled"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      {
        id: "avatarUrl",
        label: "Avatar",
        renderCell: (params: any) =>
          params.row.avatarUrl ? (
            <Avatar
              src={params.row.avatarUrl}
              alt={params.row.username || "avatar"}
              sx={{ width: 35, height: 35 }}
            />
          ) : null,
        sortable: false,
      },
      {
        id: "dateOfBirth",
        label: "Ngày sinh",
        renderCell: (params: any) =>
          params.row.dateOfBirth
            ? dayjs
                .utc(params.row.dateOfBirth)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "",
      },
      {
        id: "createdAt",
        label: "Ngày tạo",
        renderCell: (params: any) =>
          dayjs
            .utc(params.row.createdAt)
            .tz("Asia/Ho_Chi_Minh")
            .format("DD/MM/YYYY"),
      },
      {
        id: "isVerified",
        label: "Xác minh",
        renderCell: (params: any) => {
          const verified = params.row.isVerified;
          const Icon = verified ? CheckCircle : CircleAlert;
          return (
            <Chip
              label={verified ? "Đã xác minh" : "Chưa xác minh"}
              color={verified ? "success" : "default"}
              size="small"
              variant="filled"
              icon={<Icon size={16} />}
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
    ];

    if (can("accounts", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Hành động",
        renderCell: (params: any) => (
          <Pencil
            onClick={() => {
              setEditData(params.row); // truyền user vào modal để chỉnh sửa
              setOpenModal(true);
            }}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main,
            }}
          />
        ),
      });
    }

    return baseColumns;
  }, [can]);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  return (
    <Box p={2}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách người dùng
        </Typography>

        <Box display="flex" gap={2}>
          {can("accounts", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm người dùng
            </Button>
          )}
          {can("accounts", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa người dùng đã chọn
            </Button>
          )}
        </Box>
      </Stack>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={users}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* 🔹 Modal thêm/sửa */}
      <Dialog
        open={openModal}
        onClose={() => {
          setOpenModal(false);
          setEditData(null);
        }}
      >
        <AddUserModal
          open={openModal}
          onClose={() => {
            setOpenModal(false);
            setEditData(null);
          }}
          editData={editData}
          onSuccess={() => {
            fetchUsers();
            setOpenModal(false);
            setEditData(null);
          }}
        />
      </Dialog>
    </Box>
  );
};

export default AdminUsers;
