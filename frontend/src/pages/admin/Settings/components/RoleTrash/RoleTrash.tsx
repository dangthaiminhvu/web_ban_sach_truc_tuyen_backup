import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useEffect, useMemo, useState } from "react";
import type { Role } from "../../../../../types/Role";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { roleService } from "../../../../../services/roleService";
import type { ColumnDef } from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import {
  ArrowLeft,
  CheckCircleIcon,
  Filter,
  OctagonX,
  RotateCcw,
  X,
} from "lucide-react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CustomDataGrid from "../../../../../components/common/CustomDataGrid/CustomDataGrid";

const RoleTrash: React.FC = () => {
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const storedUser = localStorage.getItem("user");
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
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const notification = useNotification();

  const fetchRoles = async () => {
    setLoading(true);
    try {
      // Gọi API getTrash
      const res = await roleService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
      });

      if (res.success) {
        setRoles(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      notification.showModal("error", "Lỗi!", "Lỗi tải dữ liệu thùng rác.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, debouncedName, pageSize]);

  useEffect(() => {
    fetchRoles();
  }, [page, pageSize, debouncedSearch, debouncedName]);

  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn muốn khôi phục các Role đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => roleService.restore(id)));
      setRoles((prev) => prev.filter((r) => !selectedIds.includes(r._id!)));
      setSelectedIds([]);
      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} Role.`
      );
      fetchRoles();
    } catch (err: any) {
      notification.showModal("error", "Lỗi!", "Khôi phục thất bại.");
    }
  };

  const handleRestoreOne = async (id: string) => {
    try {
      await roleService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục Role.");
      fetchRoles();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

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

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      { id: "name", label: "Tên Role", flex: 1 },
      {
        id: "admin_panel",
        label: "Admin Panel",
        flex: 0.5,
        renderCell: (params: any) => {
          const hasPermission = params.row.permissions.find(
            (p: any) => p.resource === "admin_panel"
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
        label: "Khôi phục",
        renderCell: (params) => (
          <Tooltip title="Khôi phục">
            <IconButton
              onClick={() => handleRestoreOne(params.row._id)}
              color="success"
            >
              <RotateCcw size={20} />
            </IconButton>
          </Tooltip>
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
        <Box display="flex" alignItems="center" gap={1}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate("/admin/roles")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Role
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {can("roles", "update") && (
            <Button
              variant="contained"
              color="success"
              disabled={selectedIds.length === 0}
              onClick={handleRestoreSelected}
              startIcon={<RotateCcw size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Khôi phục đã chọn
            </Button>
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
    </Box>
  );
};

export default RoleTrash;
