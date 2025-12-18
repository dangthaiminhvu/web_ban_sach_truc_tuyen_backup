import { useEffect, useMemo, useState } from "react";
import { usePermissions } from "../../../hooks/usePermissions";
import type { ShippingMethod } from "../../../types/ShippingMethod";
import useDebounce from "../../../hooks/useDebounce";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import { useNavigate } from "react-router-dom";
import { shippingMethodService } from "../../../services/shippingMethodService";
import type { ColumnDef } from "../../../components/common/CustomDataGrid/CustomDataGrid";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { Filter, Pencil, Plus, Trash2, X } from "lucide-react";
import theme from "../../../themes/theme";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import ShippingMethodAddModal from "./components/ShippingMethodAddModal/ShippingMethodAddModal";

const AdminShippingMethods: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [items, setItems] = useState<ShippingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // --- 1. THÊM STATE FILTER CHI TIẾT ---
  const [searchValue, setSearchValue] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<string>("");
  const [nameFilter, setNameFilter] = useState("");
  const [descriptionFilter, setDescriptionFilter] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedDescription = useDebounce(descriptionFilter, 400);
  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<ShippingMethod | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  // --- 2. CẬP NHẬT FETCH DATA ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await shippingMethodService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        description: debouncedDescription || undefined,
        minPrice: debouncedMinPrice || undefined,
        maxPrice: debouncedMaxPrice || undefined,
        isActive: isActiveFilter !== "" ? isActiveFilter : undefined,
      });

      if (res.success) {
        setItems(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải phương thức vận chuyển:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách vận chuyển."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedName,
    debouncedDescription,
    debouncedMinPrice,
    debouncedMaxPrice,
    isActiveFilter,
    pageSize,
  ]);

  // Gọi API
  useEffect(() => {
    fetchData();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedName,
    debouncedDescription,
    debouncedMinPrice,
    debouncedMaxPrice,
    isActiveFilter,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: ShippingMethod) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các mục đã chọn?")) return;

    try {
      await Promise.all(
        selectedIds.map((id) => shippingMethodService.delete(id))
      );

      const deletedCount = selectedIds.length;
      setItems((prev) =>
        prev.filter((item) => !selectedIds.includes(item._id))
      );
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} mục.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa vận chuyển:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  // --- 3. XỬ LÝ FILTER UI ---
  const handleRemoveFilter = (key: string) => {
    if (key === "search") setSearchValue("");
    if (key === "isActive") setIsActiveFilter("");
    if (key === "name") setNameFilter("");
    if (key === "desc") setDescriptionFilter("");
    if (key === "min") setMinPrice("");
    if (key === "max") setMaxPrice("");
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setIsActiveFilter("");
    setNameFilter("");
    setDescriptionFilter("");
    setMinPrice("");
    setMaxPrice("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter) filters.push({ key: "name", label: `Tên: ${nameFilter}` });
    if (descriptionFilter)
      filters.push({ key: "desc", label: `Mô tả: ${descriptionFilter}` });
    if (minPrice)
      filters.push({
        key: "min",
        label: `Giá > ${parseInt(minPrice).toLocaleString()}`,
      });
    if (maxPrice)
      filters.push({
        key: "max",
        label: `Giá < ${parseInt(maxPrice).toLocaleString()}`,
      });
    if (isActiveFilter !== "")
      filters.push({
        key: "isActive",
        label:
          isActiveFilter === "true"
            ? "Trạng thái: Hoạt động"
            : "Trạng thái: Ẩn",
      });
    return filters;
  }, [
    searchValue,
    nameFilter,
    descriptionFilter,
    minPrice,
    maxPrice,
    isActiveFilter,
  ]);

  // --- Cấu hình Columns (Giữ nguyên) ---
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "name", label: "Tên phương thức", flex: 1 },
      {
        id: "price",
        label: "Giá cước",
        flex: 1,
        renderCell: (params: any) => (
          <Typography fontWeight="bold" color="primary">
            {params.row.price.toLocaleString("vi-VN")} đ
          </Typography>
        ),
      },
      { id: "estimatedDeliveryTime", label: "Thời gian giao", flex: 1 },
      {
        id: "isActive",
        label: "Trạng thái",
        flex: 0.8,
        renderCell: (params: any) => (
          <Chip
            label={params.row.isActive ? "Hoạt động" : "Ẩn"}
            color={params.row.isActive ? "success" : "default"}
            size="small"
            variant="outlined"
          />
        ),
      },
      { id: "description", label: "Mô tả", flex: 1.5 },
    ];

    if (can("shipping-methods", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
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
          Quản lý vận phương thức giao
        </Typography>
        <Box display="flex" gap={2}>
          {can("shipping-methods", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm mới
            </Button>
          )}
          {can("shipping-methods", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Xóa đã chọn
            </Button>
          )}
          {can("shipping-methods", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/shipping-methods/trash")}
              startIcon={<Trash2 size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thùng rác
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
          rows={items}
          columns={columns}
          getRowId={(row) => row._id}
          isLoading={loading}
          onSelectionChange={setSelectedIds}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* --- 4. CẬP NHẬT FILTER DRAWER --- */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 380, p: 3 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc nâng cao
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
            label="Tên phương thức"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <TextField
            label="Mô tả"
            value={descriptionFilter}
            onChange={(e) => setDescriptionFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Box display="flex" gap={1} mb={2}>
            <TextField
              label="Giá từ"
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              size="small"
              fullWidth
            />
            <TextField
              label="Giá đến"
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              size="small"
              fullWidth
            />
          </Box>

          <FormControl fullWidth size="small" sx={{ mb: 3 }}>
            <InputLabel>Trạng thái</InputLabel>
            <Select
              value={isActiveFilter}
              label="Trạng thái"
              onChange={(e) => setIsActiveFilter(e.target.value)}
            >
              <MenuItem value="">Tất cả</MenuItem>
              <MenuItem value="true">Đang hoạt động</MenuItem>
              <MenuItem value="false">Đang ẩn</MenuItem>
            </Select>
          </FormControl>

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
      <ShippingMethodAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchData();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminShippingMethods;
