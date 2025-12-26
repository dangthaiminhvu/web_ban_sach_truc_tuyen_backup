import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Filter,
  OctagonX,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import theme from "../../../themes/theme";

import type { Role } from "../../../types/Role";
import { roleService } from "../../../services/roleService";
import { usePermissions } from "../../../hooks/usePermissions";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import useDebounce from "../../../hooks/useDebounce";
import type { Permission } from "../../../types/Permission";
import RoleAddModal from "./components/RoleAddModal/RoleAddModal";
import { useNavigate } from "react-router-dom";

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
  "shipping-methods",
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
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<Record<string, Permission>>(
    {}
  );

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, debouncedName, pageSize]);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await roleService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
      });

      if (res.success) {
        setRoles(res.data);
        setTotalCount(res.totalCount);
      } else {
        notification.showModal(
          "error",
          "Lỗi!",
          "Không thể tải danh sách quyền."
        );
      }
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Lỗi tải dữ liệu."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, [page, pageSize, debouncedSearch, debouncedName]);

  // --- Logic Modal & Delete (Giữ nguyên logic cũ) ---
  const handleDeleteSelectedRoles = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các Role đã chọn?")) return;
    try {
      await Promise.all(selectedIds.map((id) => roleService.delete(id)));

      fetchRoles();
      setSelectedIds([]);
      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa ${selectedIds.length} Role.`
      );
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Không thể xóa Role.";
      notification.showModal("error", "Lỗi!", errorMsg);
    }
  };

  const handleOpenModal = (role?: Role) => {
    if (role) {
      setEditingRole(role);
      setRoleName(role.name);
      const perms: Record<string, Permission> = {};
      role.permissions.forEach((p) => {
        perms[p.resource] = { ...p };
      });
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
      [resource]: { ...prev[resource], [action]: !prev[resource][action] },
    }));
  };

  const handleSaveRole = async () => {
    try {
      setLoading(true); // Tạm dùng loading của trang
      const permsArray = Object.values(permissions);
      const payload = { name: roleName.toUpperCase(), permissions: permsArray };

      if (editingRole) {
        await roleService.update(editingRole._id!, payload);
        notification.showModal(
          "success",
          "Thành công!",
          "Cập nhật vai trò thành công."
        );
      } else {
        await roleService.create(payload);
        notification.showModal(
          "success",
          "Thành công!",
          "Tạo vai trò mới thành công."
        );
      }
      setOpenModal(false);
      fetchRoles();
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Lỗi lưu vai trò.";
      notification.showModal("error", "Thành công thất bại!", errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // --- Filter Logic ---
  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter)
      filters.push({ key: "name", label: `Tên Role: ${nameFilter}` });
    return filters;
  }, [searchValue, nameFilter]);

  const handleRemoveFilter = (key: string) => {
    if (key === "search") setSearchValue("");
    if (key === "name") setNameFilter("");
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
  };

  // --- Columns ---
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
            <CheckCircleIcon style={{ color: "green" }} size={20} />
          ) : (
            <OctagonX style={{ color: "red" }} size={20} />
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
            style={{ cursor: "pointer", color: theme.palette.primary.main }}
            size={20}
          />
        ),
      });
    }
    return baseColumns;
  }, [can]);

  return (
    <Box>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Quản lý Role & Quyền
        </Typography>
        <Box display="flex" gap={2}>
          {currentUserRole === "ADMIN" && (
            <>
              <Button
                variant="contained"
                color="success"
                onClick={() => handleOpenModal()}
                startIcon={<Plus />}
                sx={{ minWidth: ACTION_BUTTON_WIDTH }}
              >
                Thêm Role
              </Button>
              <Button
                variant="outlined"
                color="error"
                disabled={selectedIds.length === 0}
                onClick={handleDeleteSelectedRoles}
                sx={{ minWidth: ACTION_BUTTON_WIDTH }}
              >
                Xóa đã chọn
              </Button>
              <Button
                variant="outlined"
                color="warning"
                onClick={() => navigate("/admin/roles/trash")}
                startIcon={<Trash2 size={20} />}
                sx={{ minWidth: ACTION_BUTTON_WIDTH }}
              >
                Thùng rác
              </Button>
            </>
          )}
          <Button
            variant="outlined"
            startIcon={<Filter size={20} />}
            onClick={() => setFilterDrawerOpen(true)}
          >
            Lọc
          </Button>
        </Box>
      </Box>

      {/* Active Filters */}
      {activeFilters.length > 0 ? (
        <Box display="flex" gap={1} mb={2} flexWrap="wrap" alignItems="center">
          <Filter fontSize="small" />
          {activeFilters.map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              onDelete={() => handleRemoveFilter(f.key)}
              size="small"
              color="primary"
              variant="outlined"
            />
          ))}
          <Button size="small" color="error" onClick={handleResetFilters}>
            Xóa tất cả
          </Button>
        </Box>
      ) : (
        <Box mb={2} display="flex" alignItems="center" gap={1}>
          <Filter fontSize="small" />
          <Chip label="Chưa lọc" size="small" />
        </Box>
      )}

      {/* Table */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={roles}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 400, p: 3 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc Role
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm chung"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Divider sx={{ mb: 2 }}>Chi tiết</Divider>

          <TextField
            label="Tên Role"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setFilterDrawerOpen(false)}
            >
              Áp dụng
            </Button>
            <Button variant="outlined" fullWidth onClick={handleResetFilters}>
              Reset
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* Modal */}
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
        loading={loading}
      />
    </Box>
  );
};

export default Roles;
