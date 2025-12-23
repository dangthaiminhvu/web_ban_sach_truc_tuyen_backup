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
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useEffect, useMemo, useState } from "react";
import type { ShippingMethod } from "../../../../../types/ShippingMethod";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { shippingMethodService } from "../../../../../services/shippingMethodService";
import type { ColumnDef } from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import { ArrowLeft, Filter, RotateCcw, X } from "lucide-react";
import CustomDataGrid from "../../../../../components/common/CustomDataGrid/CustomDataGrid";

const ShippingMethodTrash: React.FC = () => {
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [items, setItems] = useState<ShippingMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // --- 1. THÊM STATE FILTER ---
  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [descriptionFilter, setDescriptionFilter] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedDescription = useDebounce(descriptionFilter, 400);
  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();

  // --- 2. CẬP NHẬT API CALL ---
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await shippingMethodService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        description: debouncedDescription || undefined,
        minPrice: debouncedMinPrice || undefined,
        maxPrice: debouncedMaxPrice || undefined,
      });
      if (res.success) {
        setItems(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải thùng rác:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được dữ liệu thùng rác."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedName,
    debouncedDescription,
    debouncedMinPrice,
    debouncedMaxPrice,
    pageSize,
  ]);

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
  ]);

  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(`Bạn muốn khôi phục ${selectedIds.length} mục đã chọn?`)
    )
      return;

    try {
      await Promise.all(
        selectedIds.map((id) => shippingMethodService.restore(id))
      );

      setItems((prev) =>
        prev.filter((item) => !selectedIds.includes(item._id))
      );
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} mục.`
      );
      fetchData();
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Khôi phục thất bại."
      );
    }
  };

  const handleRestoreOne = async (id: string) => {
    try {
      await shippingMethodService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục mục này.");
      fetchData();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  // --- 3. XỬ LÝ FILTER UI ---
  const handleRemoveFilter = (key: string) => {
    if (key === "search") setSearchValue("");
    if (key === "name") setNameFilter("");
    if (key === "desc") setDescriptionFilter("");
    if (key === "min") setMinPrice("");
    if (key === "max") setMaxPrice("");
  };

  const handleResetFilters = () => {
    setSearchValue("");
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
    return filters;
  }, [searchValue, nameFilter, descriptionFilter, minPrice, maxPrice]);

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
          <Typography>{params.row.price.toLocaleString("vi-VN")} đ</Typography>
        ),
      },
      { id: "description", label: "Mô tả", flex: 1 },
    ];

    if (can("shipping-methods", "update")) {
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
            onClick={() => navigate("/admin/shipping-methods")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Phương thức giao
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {can("shipping-methods", "update") && (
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

export default ShippingMethodTrash;
