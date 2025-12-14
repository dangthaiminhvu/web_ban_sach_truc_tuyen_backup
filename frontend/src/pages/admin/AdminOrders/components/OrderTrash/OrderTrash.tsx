import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useEffect, useMemo, useState } from "react";
import type { Order } from "../../../../../types/Order";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { orderService } from "../../../../../services/orderService";
import type { ColumnDef } from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import dayjs from "dayjs";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { ArrowLeft, Eye, Filter, RotateCcw, X } from "lucide-react";
import CustomDataGrid from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import OrderDetailViewModal from "../OrderDetailViewModal/OrderDetailViewModal";

const OrderTrash: React.FC = () => {
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [searchValue, setSearchValue] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("");
  const [accountNameFilter, setAccountNameFilter] = useState<string>("");
  const [shippingAddressFilter, setShippingAddressFilter] =
    useState<string>("");
  const [minOrderDate, setMinOrderDate] = useState("");
  const [maxOrderDate, setMaxOrderDate] = useState("");
  const [minTotalAmount, setMinTotalAmount] = useState("");
  const [maxTotalAmount, setMaxTotalAmount] = useState("");
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedAccountName = useDebounce(accountNameFilter, 400);
  const debouncedShippingAddress = useDebounce(shippingAddressFilter, 400);
  const debouncedMinTotal = useDebounce(minTotalAmount, 400);
  const debouncedMaxTotal = useDebounce(maxTotalAmount, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const notification = useNotification();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        status: statusFilter || undefined,
        paymentMethod: paymentMethodFilter || undefined,
        shippingAddress: debouncedShippingAddress || undefined,
        accountName: debouncedAccountName || undefined,
        minOrderDate: minOrderDate || undefined,
        maxOrderDate: maxOrderDate || undefined,
        minTotalAmount: debouncedMinTotal
          ? Number(debouncedMinTotal)
          : undefined,
        maxTotalAmount: debouncedMaxTotal
          ? Number(debouncedMaxTotal)
          : undefined,
      });

      if (res.success) {
        // Map dữ liệu customer giống AdminOrders
        const mapped = res.data.map((o: any) => ({
          ...o,
          customer: o.account
            ? {
                id: o.account._id,
                name: `${o.account.username} (${o.account.firstName} ${o.account.lastName})`,
              }
            : { name: "Khách lẻ" },
        }));
        setOrders(mapped);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi khi tải thùng rác đơn hàng:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách thùng rác."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    statusFilter,
    paymentMethodFilter,
    debouncedAccountName,
    debouncedShippingAddress,
    minOrderDate,
    maxOrderDate,
    debouncedMinTotal,
    debouncedMaxTotal,
    pageSize,
  ]);

  useEffect(() => {
    fetchOrders();
  }, [
    page,
    pageSize,
    debouncedSearch,
    statusFilter,
    paymentMethodFilter,
    debouncedAccountName,
    debouncedShippingAddress,
    minOrderDate,
    maxOrderDate,
    debouncedMinTotal,
    debouncedMaxTotal,
  ]);

  // --- 4. HANDLERS (KHÔI PHỤC & VIEW) ---

  const handleViewDetail = (row: Order) => {
    setSelectedOrder(row);
    setOpenDetailModal(true);
  };

  // Khôi phục nhiều
  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Bạn muốn khôi phục ${selectedIds.length} đơn hàng đã chọn?`
      )
    )
      return;

    try {
      await Promise.all(selectedIds.map((id) => orderService.restore(id)));

      setOrders((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);
      setTotalCount((prev) => prev - selectedIds.length);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} đơn hàng.`
      );
      fetchOrders();
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Khôi phục thất bại."
      );
    }
  };

  // Khôi phục 1 dòng
  const handleRestoreOne = async (id: string) => {
    try {
      await orderService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục đơn hàng.");
      fetchOrders();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (statusFilter) {
      const label =
        {
          PENDING: "CHỜ XỬ LÝ",
          PAID: "ĐÃ THANH TOÁN",
          SHIPPED: "ĐÃ GIAO HÀNG",
          COMPLETED: "HOÀN THÀNH",
          CANCELED: "ĐÃ HỦY",
        }[statusFilter] || statusFilter;
      filters.push({ key: "status", label: `Trạng thái: ${label}` });
    }
    if (paymentMethodFilter) {
      const label =
        {
          CASH: "Tiền mặt",
          CREDIT_CARD: "Thẻ tín dụng",
          BANK_TRANSFER: "Chuyển khoản",
        }[paymentMethodFilter] || paymentMethodFilter;
      filters.push({ key: "paymentMethod", label: `PTTT: ${label}` });
    }
    if (accountNameFilter)
      filters.push({
        key: "accountName",
        label: `Khách: ${accountNameFilter}`,
      });
    if (shippingAddressFilter)
      filters.push({
        key: "shippingAddress",
        label: `Địa chỉ: ${shippingAddressFilter}`,
      });
    if (minOrderDate || maxOrderDate)
      filters.push({
        key: "orderDate",
        label: `Ngày đặt: ${minOrderDate || "..."} → ${maxOrderDate || "..."}`,
      });
    if (minTotalAmount || maxTotalAmount)
      filters.push({
        key: "totalAmount",
        label: `Tổng tiền: ${minTotalAmount || "..."} → ${
          maxTotalAmount || "..."
        } VNĐ`,
      });
    return filters;
  }, [
    searchValue,
    statusFilter,
    paymentMethodFilter,
    accountNameFilter,
    shippingAddressFilter,
    minOrderDate,
    maxOrderDate,
    minTotalAmount,
    maxTotalAmount,
  ]);

  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "status":
        setStatusFilter("");
        break;
      case "paymentMethod":
        setPaymentMethodFilter("");
        break;
      case "accountName":
        setAccountNameFilter("");
        break;
      case "shippingAddress":
        setShippingAddressFilter("");
        break;
      case "orderDate":
        setMinOrderDate("");
        setMaxOrderDate("");
        break;
      case "totalAmount":
        setMinTotalAmount("");
        setMaxTotalAmount("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setStatusFilter("");
    setPaymentMethodFilter("");
    setAccountNameFilter("");
    setShippingAddressFilter("");
    setMinOrderDate("");
    setMaxOrderDate("");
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
        renderCell: (p) => <span>{p.row.customer?.name || "Khách lẻ"}</span>,
      },
      {
        id: "orderDate",
        label: "Ngày đặt",
        flex: 1,
        renderCell: (p) => dayjs(p.row.orderDate).format("DD/MM/YYYY HH:mm"),
      },
      {
        id: "totalAmount",
        label: "Tổng tiền (VNĐ)",
        flex: 1,
        renderCell: (p) =>
          new Intl.NumberFormat("vi-VN").format(p.row.totalAmount),
      },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (p) => {
          let color: any = "default";
          let label = p.row.status;
          switch (p.row.status) {
            case "PENDING":
              color = "warning";
              label = "CHỜ XỬ LÝ";
              break;
            case "PAID":
              color = "info";
              label = "ĐÃ THANH TOÁN";
              break;
            case "SHIPPED":
              color = "primary";
              label = "ĐÃ GIAO HÀNG";
              break;
            case "COMPLETED":
              color = "success";
              label = "HOÀN THÀNH";
              break;
            case "CANCELED":
              color = "error";
              label = "ĐÃ HỦY";
              break;
          }
          return (
            <Chip
              label={label}
              color={color}
              size="small"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      {
        id: "paymentMethod",
        label: "Thanh toán",
        flex: 1,
        renderCell: (p) => {
          switch (p.row.paymentMethod) {
            case "CASH":
              return "Tiền mặt";
            case "CREDIT_CARD":
              return "Thẻ tín dụng";
            case "BANK_TRANSFER":
              return "Chuyển khoản";
            default:
              return p.row.paymentMethod;
          }
        },
      },
      { id: "shippingAddress", label: "Địa chỉ giao", flex: 1.5 },
    ];

    if (can("orders", "read")) {
      baseColumns.push({
        id: "view",
        label: "Xem",
        renderCell: (p) => (
          <Tooltip title="Xem chi tiết">
            <IconButton onClick={() => handleViewDetail(p.row)} color="primary">
              <Eye size={20} />
            </IconButton>
          </Tooltip>
        ),
      });
    }

    // 2. Nút Khôi phục
    if (can("orders", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Khôi phục",
        renderCell: (p) => (
          <Tooltip title="Khôi phục">
            <IconButton
              onClick={() => handleRestoreOne(p.row._id)}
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

  // --- 7. RENDER ---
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
            onClick={() => navigate("/admin/orders")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Đơn hàng
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {can("orders", "update") && (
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

      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          rows={orders}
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
      {/* COPY NGUYÊN Drawer TỪ AdminOrders */}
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
              Bộ lọc đơn hàng
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>
          <TextField
            label="Tìm kiếm (mã đơn, khách hàng, địa chỉ...)"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <Autocomplete
            size="small"
            options={
              ["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELED"] as const
            }
            getOptionLabel={(option) => {
              const labels: Record<string, string> = {
                PENDING: "CHỜ XỬ LÝ",
                PAID: "ĐÃ THANH TOÁN",
                SHIPPED: "ĐÃ GIAO HÀNG",
                COMPLETED: "HOÀN THÀNH",
                CANCELED: "ĐÃ HỦY",
              };
              return labels[option] || option;
            }}
            value={statusFilter}
            onChange={(_, v) => setStatusFilter(v ?? "")}
            renderInput={(params) => (
              <TextField {...params} label="Trạng thái" />
            )}
            sx={{ mb: 2 }}
          />
          <Autocomplete
            size="small"
            options={["CASH", "CREDIT_CARD", "BANK_TRANSFER"] as const}
            getOptionLabel={(option) => {
              const labels: Record<string, string> = {
                CASH: "Tiền mặt",
                CREDIT_CARD: "Thẻ tín dụng",
                BANK_TRANSFER: "Chuyển khoản ngân hàng",
              };
              return labels[option] || option;
            }}
            value={paymentMethodFilter}
            onChange={(_, v) => setPaymentMethodFilter(v ?? "")}
            renderInput={(params) => (
              <TextField {...params} label="Phương thức thanh toán" />
            )}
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
          <TextField
            label="Địa chỉ giao hàng"
            value={shippingAddressFilter}
            onChange={(e) => setShippingAddressFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <Typography variant="subtitle2" fontWeight={600} mt={3} mb={1}>
            Ngày đặt hàng
          </Typography>
          <Box display="flex" gap={1} mb={2}>
            <TextField
              type="date"
              label="Từ ngày"
              size="small"
              value={minOrderDate}
              onChange={(e) => setMinOrderDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="date"
              label="Đến ngày"
              size="small"
              value={maxOrderDate}
              onChange={(e) => setMaxOrderDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
          </Box>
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

      {/* Modal View Detail */}
      <OrderDetailViewModal
        open={openDetailModal}
        onClose={() => {
          setOpenDetailModal(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />
    </Box>
  );
};

export default OrderTrash;
