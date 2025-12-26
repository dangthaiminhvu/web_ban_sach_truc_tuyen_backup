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
import { Filter, X, RotateCcw } from "lucide-react";

import { usePermissions } from "../../../hooks/usePermissions";
import useDebounce from "../../../hooks/useDebounce";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import { paymentService } from "../../../services/paymentService";
import type { ColumnDef } from "../../../components/common/CustomDataGrid/CustomDataGrid";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";

const AdminPayments: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);
  const canReadPayments = can("orders", "read");

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Pagination states
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Filter states
  const [searchValue, setSearchValue] = useState(""); // Search by content or Order ID
  const [minAmount, setMinAmount] = useState<number | "">("");
  const [maxAmount, setMaxAmount] = useState<number | "">("");
  const [gatewayFilter, setGatewayFilter] = useState("");

  // Debounce filters
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedMinAmount = useDebounce(minAmount, 400);
  const debouncedMaxAmount = useDebounce(maxAmount, 400);

  const notification = useNotification();

  /** Lấy danh sách giao dịch */
  const fetchTransactions = async () => {
    if (!canReadPayments) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await paymentService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        minAmount: debouncedMinAmount || undefined,
        maxAmount: debouncedMaxAmount || undefined,
        gateway: gatewayFilter || undefined,
      });

      if (res.success) {
        setTransactions(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi khi tải giao dịch:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách giao dịch."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, debouncedMinAmount, debouncedMaxAmount, gatewayFilter]);

  useEffect(() => {
    fetchTransactions();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedMinAmount,
    debouncedMaxAmount,
    gatewayFilter,
  ]);

  /** Xóa một filter */
  const handleRemoveFilter = (filterKey: string) => {
    switch (filterKey) {
      case "search":
        setSearchValue("");
        break;
      case "amount":
        setMinAmount("");
        setMaxAmount("");
        break;
      case "gateway":
        setGatewayFilter("");
        break;
    }
  };

  /** Reset tất cả filters */
  const handleResetFilters = () => {
    setSearchValue("");
    setMinAmount("");
    setMaxAmount("");
    setGatewayFilter("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (minAmount || maxAmount) {
      filters.push({
        key: "amount",
        label: `Tiền: ${minAmount || 0} - ${maxAmount || "∞"}₫`,
      });
    }
    if (gatewayFilter)
      filters.push({ key: "gateway", label: `Cổng: ${gatewayFilter}` });
    return filters;
  }, [searchValue, minAmount, maxAmount, gatewayFilter]);

  const columns: ColumnDef[] = useMemo(
    () => [
      {
        id: "stt",
        label: "STT",
        width: 70,
        renderCell: (params) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      {
        id: "transferDate",
        label: "Thời gian",
        flex: 1,
        renderCell: (params) => new Date(params.value).toLocaleString("vi-VN"),
      },
      {
        id: "orderId",
        label: "Mã Đơn Hàng",
        flex: 1,
        renderCell: (params) => (
          <Typography variant="body2" fontWeight="bold" color="primary">
            #{params.value?.toString().slice(-6).toUpperCase()}
          </Typography>
        ),
      },
      {
        id: "amount",
        label: "Số tiền nhận",
        flex: 1,
        align: "right",
        renderCell: (params) => (
          <Typography variant="body2" fontWeight="bold" color="success.main">
            +{params.value?.toLocaleString()}₫
          </Typography>
        ),
      },
      {
        id: "content",
        label: "Nội dung chuyển khoản",
        flex: 2,
      },
      {
        id: "transactionReference",
        label: "Mã GD Bank",
        flex: 1,
      },
      {
        id: "gateway",
        label: "Cổng",
        flex: 0.8,
        renderCell: (params) => (
          <Chip label={params.value} size="small" variant="outlined" />
        ),
      },
    ],
    []
  );

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Lịch sử giao dịch thanh toán
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="outlined"
            startIcon={<RotateCcw size={20} />}
            onClick={fetchTransactions}
          >
            Làm mới
          </Button>
          <Button
            variant="contained"
            startIcon={<Filter size={20} />}
            onClick={() => setFilterDrawerOpen(true)}
          >
            Lọc giao dịch
          </Button>
        </Box>
      </Box>

      {/* Hiển thị Chips lọc đang hoạt động */}
      <Box
        display="flex"
        gap={1}
        mb={2}
        sx={{ flexWrap: "wrap", alignItems: "center" }}
      >
        <Filter size={16} />
        {activeFilters.length > 0 ? (
          <>
            {activeFilters.map((f) => (
              <Chip
                key={f.key}
                label={f.label}
                onDelete={() => handleRemoveFilter(f.key)}
                color="primary"
                variant="outlined"
                size="small"
              />
            ))}
            <Button size="small" color="error" onClick={handleResetFilters}>
              Xóa tất cả
            </Button>
          </>
        ) : (
          <Chip label="Tất cả giao dịch" variant="outlined" size="small" />
        )}
      </Box>

      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={transactions}
          columns={columns}
          isLoading={loading}
          getRowId={(row) => row._id}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* Drawer Bộ lọc */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box
          sx={{
            width: 350,
            p: 3,
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc nâng cao
            </Typography>
            <X
              size={24}
              style={{ cursor: "pointer" }}
              onClick={() => setFilterDrawerOpen(false)}
            />
          </Box>

          <TextField
            label="Tìm kiếm nội dung / Mã đơn"
            fullWidth
            size="small"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="VD: DH123, Nội dung chuyển khoản..."
          />

          <Box>
            <Typography variant="subtitle2" gutterBottom fontWeight="bold">
              Khoảng tiền nhận (VNĐ)
            </Typography>
            <Box display="flex" gap={1}>
              <TextField
                label="Từ"
                type="number"
                size="small"
                value={minAmount}
                onChange={(e) =>
                  setMinAmount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
              <TextField
                label="Đến"
                type="number"
                size="small"
                value={maxAmount}
                onChange={(e) =>
                  setMaxAmount(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
              />
            </Box>
          </Box>

          <TextField
            label="Cổng thanh toán"
            fullWidth
            size="small"
            value={gatewayFilter}
            onChange={(e) => setGatewayFilter(e.target.value)}
            placeholder="VD: SePay"
          />

          <Box display="flex" gap={2} mt={2}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setFilterDrawerOpen(false)}
            >
              Áp dụng
            </Button>
            <Button
              variant="outlined"
              fullWidth
              color="secondary"
              onClick={handleResetFilters}
            >
              Xóa hết
            </Button>
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
};

export default AdminPayments;
