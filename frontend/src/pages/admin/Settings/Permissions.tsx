import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { CheckCircleIcon, OctagonX, Pencil } from "lucide-react";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { Role } from "../../../types/Role";
import type { Permission } from "../../../types/Permission";
import { roleService } from "../../../services/roleService";
import RoleAddModal from "./components/RoleAddModal/RoleAddModal";
import { usePermissions } from "../../../hooks/usePermissions";
import theme from "../../../themes/theme";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";

const resources = [
  "accounts",
  "books",
  "book-types",
  "authors",
  "publishers",
  "posts",
  "banners",
  "companies",
  "branches",
  "distributors",
  "orders",
  "carts",
  "payments",
  "promotions",
  "vouchers",
  "reviews",
  "logs",
  "admin_panel",
];

const Roles: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role.name : "";
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<Record<string, Permission>>(
    {}
  );
  const notification = useNotification();

  /// fetch all roles
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await roleService.getAll();
      if (res.success) {
        setRoles(res.data);
      } else {
        notification.showModal(
          "error",
          "Lỗi!",
          res.message || "Không thể tải danh sách quyền."
        );
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Không thể tải danh sách quyền.";

      notification.showModal("error", "Lỗi!", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleDeleteSelectedRoles = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các Role đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => roleService.delete(id)));

      // Refresh danh sách
      fetchRoles();
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa ${selectedIds.length} Role.`
      );
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Không thể xóa Role.";

      notification.showModal("error", "Lỗi!", errorMessage);
    }
  };

  // mở modal tạo hoặc sửa
  const handleOpenModal = (role?: Role) => {
    if (role) {
      setEditingRole(role);
      setRoleName(role.name);
      const perms: Record<string, Permission> = {};
      role.permissions.forEach((p) => {
        perms[p.resource] = { ...p };
      });
      // đảm bảo tất cả resources có ít nhất object
      resources.forEach((r) => {
        if (!perms[r])
          perms[r] = {
            resource: r,
            create: false,
            read: false,
            update: false,
            delete: false,
          };
      });
      setPermissions(perms);
    } else {
      setEditingRole(null);
      setRoleName("");
      const perms: Record<string, Permission> = {};
      resources.forEach((r) => {
        perms[r] = {
          resource: r,
          create: false,
          read: false,
          update: false,
          delete: false,
        };
      });
      setPermissions(perms);
    }
    setOpenModal(true);
  };

  const handleCheckboxChange = (
    resource: string,
    action: keyof Omit<Permission, "resource">
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [resource]: {
        ...prev[resource],
        [action]: !prev[resource][action],
      },
    }));
  };
  const handleSaveRole = async () => {
    try {
      setLoading(true);
      const permsArray = Object.values(permissions);

      if (editingRole) {
        await roleService.update(editingRole._id!, {
          name: roleName.toUpperCase(),
          permissions: permsArray,
        });

        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật vai trò thành công."
        );
      } else {
        await roleService.create({
          name: roleName.toUpperCase(),
          permissions: permsArray,
        });

        notification.showModal(
          "success",
          "Thành công!",
          "Tạo vai trò mới thành công."
        );
      }

      setOpenModal(false);
      fetchRoles();
    } catch (err: any) {
      console.error("Lỗi lưu role:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể lưu vai trò. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      { id: "name", label: "Tên Role", flex: 1 },
      {
        id: "admin_panel",
        label: "Admin Panel",
        flex: 0.5,
        renderCell: (params: any) => {
          const hasPermission = params.row.permissions.find(
            (p: Permission) => p.resource === "admin_panel"
          )?.read;

          return hasPermission ? (
            <CheckCircleIcon style={{ color: "green" }} />
          ) : (
            <OctagonX style={{ color: "red" }} />
          );
        },
      },
    ];

    if (can("roles", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleOpenModal(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main, // Lấy màu từ theme
            }}
          />
        ),
      });
    }

    return baseColumns;
  }, [can]);

  return (
    <Box p={2}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Quản lý Role & Quyền
        </Typography>

        {currentUserRole === "ADMIN" && (
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={() => handleOpenModal()}
              sx={{ borderRadius: 2 }}
            >
              + Thêm Role
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelectedRoles}
              sx={{ borderRadius: 2 }}
            >
              Xóa Role đã chọn
            </Button>
          </Box>
        )}
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={roles}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* Modal tạo / sửa Role */}
      <RoleAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        roleName={roleName}
        setRoleName={setRoleName}
        resources={resources}
        permissions={permissions}
        handleCheckboxChange={handleCheckboxChange}
        handleSaveRole={handleSaveRole}
        editingRole={!!editingRole}
      />
    </Box>
  );
};

export default Roles;
