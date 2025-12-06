import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";
import { Filter, Plus, X } from "lucide-react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

import type { Cart } from "../../../types/Cart";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { cartService } from "../../../services/cartService";
import CartAddModal from "./components/CartAddModal/CartAddModal";
import CartItemViewModal from "./components/CartItemViewModal/CartItemViewModal.tsx";
import { usePermissions } from "../../../hooks/usePermissions";
import { Eye, Pencil } from "lucide-react";
import theme from "../../../themes/theme";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider.tsx";

const Carts: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  // Data & pagination
  const [carts, setCarts] = useState<Cart[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Search & debounce
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Filters
  const [accountNameFilter, setAccountNameFilter] = useState<string>("");
  const [minTotalAmount, setMinTotalAmount] = useState("");
  const [maxTotalAmount, setMaxTotalAmount] = useState("");

  // UI states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Cart | null>(null);
  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [selectedCart, setSelectedCart] = useState<Cart | null>(null);

  const notification = useNotification();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 400);
    return () => clearTimeout(timer);
  }, [searchValue]);

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    accountNameFilter,
    minTotalAmount,
    maxTotalAmount,
    pageSize,
  ]);

  // Fetch carts
  const fetchCarts = async () => {
    setLoading(true);
    try {
      const res = await cartService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        accountName: accountNameFilter || undefined,
        minTotalAmount: minTotalAmount ? Number(minTotalAmount) : undefined,
        maxTotalAmount: maxTotalAmount ? Number(maxTotalAmount) : undefined,
      });

      if (res.success) {
        const mapped = res.data.map((c: any) => ({
          ...c,
          customer: c.account
            ? {
                id: c.account._id,
                name: `${c.account.username} (${c.account.firstName} ${c.account.lastName})`,
              }
            : { name: "Không xác định" },
        }));
        setCarts(mapped);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi khi tải giỏ hàng:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách giỏ hàng."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarts();
  }, [
    page,
    pageSize,
    debouncedSearch,
    accountNameFilter,
    minTotalAmount,
    maxTotalAmount,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Cart) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleViewDetail = (row: Cart) => {
    setSelectedCart(row);
    setOpenDetailModal(true);
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length || !window.confirm("Xóa các giỏ hàng đã chọn?"))
      return;
    try {
      for (const id of selectedIds) await cartService.delete(id);

      const deletedCount = selectedIds.length;

      setCarts((prev) => prev.filter((c) => !selectedIds.includes(c._id)));
      setSelectedIds([]);
      setTotalCount((prev) => prev - deletedCount);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} giỏ hàng.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa giỏ hàng:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  // Active filters chips
  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (accountNameFilter)
      filters.push({
        key: "accountName",
        label: `Khách: ${accountNameFilter}`,
      });
    if (minTotalAmount || maxTotalAmount)
      filters.push({
        key: "totalAmount",
        label: `Tổng tiền: ${minTotalAmount || "..."} → ${
          maxTotalAmount || "..."
        } VNĐ`,
      });
    return filters;
  }, [searchValue, accountNameFilter, minTotalAmount, maxTotalAmount]);

  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "accountName":
        setAccountNameFilter("");
        break;
      case "totalAmount":
        setMinTotalAmount("");
        setMaxTotalAmount("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setAccountNameFilter("");
    setMinTotalAmount("");
    setMaxTotalAmount("");
  };

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      {
        id: "customer",
        label: "Khách hàng",
        flex: 1,
        renderCell: (p) => (
          <span>{p.row.customer?.name || "Không xác định"}</span>
        ),
      },
      {
        id: "createdAt",
        label: "Ngày tạo",
        flex: 1,
        renderCell: (p) => dayjs(p.row.createdAt).format("DD/MM/YYYY HH:mm"),
      },
      {
        id: "totalAmount",
        label: "Tổng tiền (VNĐ)",
        flex: 1,
        renderCell: (p) =>
          new Intl.NumberFormat("vi-VN").format(p.row.totalAmount),
      },
      {
        id: "itemsCount",
        label: "Số lượng sách",
        flex: 1,
        renderCell: (p) => p.row.items?.length || 0,
      },
    ];

    if (can("carts", "update")) {
      baseColumns.push({
        id: "edit",
        label: "Sửa",
        renderCell: (p) => (
          <Pencil
            onClick={() => handleEdit(p.row)}
            style={{ cursor: "pointer", color: theme.palette.primary.main }}
          />
        ),
      });
    }

    if (can("carts", "read")) {
      baseColumns.push({
        id: "view",
        label: "Xem",
        renderCell: (p) => (
          <Eye
            onClick={() => handleViewDetail(p.row)}
            style={{ cursor: "pointer", color: theme.palette.primary.main }}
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
          Danh sách giỏ hàng
        </Typography>
        <Box display="flex" gap={2}>
          {can("carts", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus />}
            >
              Thêm giỏ hàng
            </Button>
          )}
          {can("carts", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={!selectedIds.length}
              onClick={handleDeleteSelected}
            >
              Xóa đã chọn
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
          rows={carts}
          columns={columns}
          getRowId={(r) => r._id}
          isLoading={loading}
          onSelectionChange={setSelectedIds}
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
              Bộ lọc giỏ hàng
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm (tên khách hàng...)"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <TextField
            label="Tên khách hàng"
            value={accountNameFilter}
            onChange={(e) => setAccountNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Typography variant="subtitle2" fontWeight={600} mt={3} mb={1}>
            Tổng tiền (VNĐ)
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minTotalAmount}
              onChange={(e) => setMinTotalAmount(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxTotalAmount}
              onChange={(e) => setMaxTotalAmount(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>

          <Box display="flex" gap={2} mt={4}>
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

      {/* Modals */}
      <CartAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchCarts();
          setOpenModal(false);
        }}
      />

      <CartItemViewModal
        open={openDetailModal}
        onClose={() => {
          setOpenDetailModal(false);
          setSelectedCart(null);
        }}
        cart={selectedCart}
        onSuccess={fetchCarts}
      />
    </Box>
  );
};

export default Carts;
