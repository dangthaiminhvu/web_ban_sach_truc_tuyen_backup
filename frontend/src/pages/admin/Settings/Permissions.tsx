// 📁 src/pages/admin/Permissions/Roles.tsx
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Typography,
} from "@mui/material";
import { Pencil } from "lucide-react";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { Role } from "../../../types/Role";
import type { Permission } from "../../../types/Permission";
import { roleService } from "../../../services/roleService";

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
  "payments",
  "promotions",
  "admin_panel",
];

const Roles: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role.name : "";

  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleName, setRoleName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [permissions, setPermissions] = useState<Record<string, Permission>>(
    {}
  );

  // fetch all roles
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await roleService.getAll();
      if (res.success) setRoles(res.data);
    } catch (err) {
      console.error("Lỗi tải role:", err);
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
      for (const id of selectedIds) {
        await roleService.delete(id); // cần có roleService tương tự bookTypeService
      }
      fetchRoles(); // refresh lại danh sách
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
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
      } else {
        await roleService.create({
          name: roleName.toUpperCase(),
          permissions: permsArray,
        });
      }
      setOpenModal(false);
      fetchRoles();
    } catch (err) {
      console.error("Lỗi lưu role:", err);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { id: "name", label: "Tên Role", flex: 1 },
    {
      id: "admin_panel",
      label: "Admin Panel",
      flex: 0.5,
      renderCell: (params: any) =>
        params.row.permissions.find(
          (p: Permission) => p.resource === "admin_panel"
        )?.read
          ? "✅"
          : "❌",
    },
    {
      id: "actions",
      label: "Hành động",
      flex: 0.5,
      renderCell: (params: any) => (
        <IconButton
          color="primary"
          size="small"
          onClick={() => handleOpenModal(params.row)}
        >
          <Pencil size={16} />
        </IconButton>
      ),
    },
  ];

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
          rows={roles}
          columns={columns}
          role="admin"
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* Modal tạo / sửa Role */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>
          {editingRole ? "Chỉnh sửa Role" : "Tạo Role mới"}
        </DialogTitle>
        <DialogContent>
          <TextField
            label="Tên Role"
            fullWidth
            margin="normal"
            value={roleName}
            onChange={(e) => setRoleName(e.target.value)}
          />

          <Typography variant="subtitle1" mt={2}>
            Chọn quyền cho từng resource
          </Typography>
          {resources.map((r) => (
            <Box key={r} mb={1} borderBottom="1px solid #eee" pb={1}>
              <Typography variant="body2">{r}</Typography>
              <FormGroup row>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions[r]?.create}
                      onChange={() => handleCheckboxChange(r, "create")}
                    />
                  }
                  label="Create"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions[r]?.read}
                      onChange={() => handleCheckboxChange(r, "read")}
                    />
                  }
                  label="Read"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions[r]?.update}
                      onChange={() => handleCheckboxChange(r, "update")}
                    />
                  }
                  label="Update"
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={permissions[r]?.delete}
                      onChange={() => handleCheckboxChange(r, "delete")}
                    />
                  }
                  label="Delete"
                />
              </FormGroup>
            </Box>
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenModal(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleSaveRole}>
            Lưu
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Roles;
