import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useEffect, useMemo, useState } from "react";
import type { Order } from "../../../../../types/Order";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { orderService } from "../../../../../services/orderService";
import { shippingMethodService } from "../../../../../services/shippingMethodService";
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
  const [voucherCodeFilter, setVoucherCodeFilter] = useState("");
  const [minSubTotal, setMinSubTotal] = useState("");
  const [maxSubTotal, setMaxSubTotal] = useState("");
  const [minDiscount, setMinDiscount] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minShippingFee, setMinShippingFee] = useState("");
  const [maxShippingFee, setMaxShippingFee] = useState("");
  const [receiverNameFilter, setReceiverNameFilter] = useState("");
  const [receiverPhoneFilter, setReceiverPhoneFilter] = useState("");
  const [shippingMethodIdFilter, setShippingMethodIdFilter] = useState("");
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedAccountName = useDebounce(accountNameFilter, 400);
  const debouncedShippingAddress = useDebounce(shippingAddressFilter, 400);
  const debouncedMinTotal = useDebounce(minTotalAmount, 400);
  const debouncedMaxTotal = useDebounce(maxTotalAmount, 400);
  const debouncedVoucherCode = useDebounce(voucherCodeFilter, 400);
  const debouncedMinSubTotal = useDebounce(minSubTotal, 400);
  const debouncedMaxSubTotal = useDebounce(maxSubTotal, 400);
  const debouncedMinDiscount = useDebounce(minDiscount, 400);
  const debouncedMaxDiscount = useDebounce(maxDiscount, 400);
  const debouncedMinShipping = useDebounce(minShippingFee, 400);
  const debouncedMaxShipping = useDebounce(maxShippingFee, 400);
  const debouncedReceiverName = useDebounce(receiverNameFilter, 400);
  const debouncedReceiverPhone = useDebounce(receiverPhoneFilter, 400);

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
        voucherCode: debouncedVoucherCode || undefined,
        minSubTotal: debouncedMinSubTotal || undefined,
        maxSubTotal: debouncedMaxSubTotal || undefined,
        minDiscount: debouncedMinDiscount || undefined,
        maxDiscount: debouncedMaxDiscount || undefined,
        minShippingFee: debouncedMinShipping || undefined,
        maxShippingFee: debouncedMaxShipping || undefined,
        receiverName: debouncedReceiverName || undefined,
        receiverPhone: debouncedReceiverPhone || undefined,
        shippingMethodId: shippingMethodIdFilter || undefined,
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
    debouncedVoucherCode,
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
    debouncedVoucherCode,
    debouncedMinSubTotal,
    debouncedMaxSubTotal,
    debouncedMinDiscount,
    debouncedMaxDiscount,
    debouncedMinShipping,
    debouncedMaxShipping,
    debouncedReceiverName,
    debouncedReceiverPhone,
    shippingMethodIdFilter,
  ]);

  useEffect(() => {
    const fetchShippingMethods = async () => {
      try {
        const res = await shippingMethodService.get(0, 50);
        if (res.success) setShippingMethods(res.data || []);
      } catch (err) {
        console.error("Lỗi tải đơn vị vận chuyển:", err);
      }
    };

    fetchShippingMethods();
  }, []);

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
    if (voucherCodeFilter)
      filters.push({
        key: "voucherCode",
        label: `Mã Voucher: ${voucherCodeFilter}`,
      });
    if (minSubTotal || maxSubTotal)
      filters.push({
        key: "subTotal",
        label: `Tiền hàng: ${minSubTotal || "..."} → ${maxSubTotal || "..."}`,
      });
    if (minDiscount || maxDiscount)
      filters.push({
        key: "discount",
        label: `Giảm giá: ${minDiscount || "..."} → ${maxDiscount || "..."}`,
      });
    if (minShippingFee || maxShippingFee)
      filters.push({
        key: "shippingFee",
        label: `Phí ship: ${minShippingFee || "..."} → ${
          maxShippingFee || "..."
        }`,
      });
    if (receiverNameFilter)
      filters.push({
        key: "receiverName",
        label: `Người nhận: ${receiverNameFilter}`,
      });
    if (receiverPhoneFilter)
      filters.push({
        key: "receiverPhone",
        label: `SĐT: ${receiverPhoneFilter}`,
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
    voucherCodeFilter,
    minSubTotal,
    maxSubTotal,
    minDiscount,
    maxDiscount,
    minShippingFee,
    maxShippingFee,
    receiverNameFilter,
    receiverPhoneFilter,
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
      case "voucherCode":
        setVoucherCodeFilter("");
        break;
      case "subTotal":
        setMinSubTotal("");
        setMaxSubTotal("");
        break;
      case "discount":
        setMinDiscount("");
        setMaxDiscount("");
        break;
      case "shippingFee":
        setMinShippingFee("");
        setMaxShippingFee("");
        break;
      case "receiverName":
        setReceiverNameFilter("");
        break;
      case "receiverPhone":
        setReceiverPhoneFilter("");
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
    setVoucherCodeFilter("");
    setMinSubTotal("");
    setMaxSubTotal("");
    setMinDiscount("");
    setMaxDiscount("");
    setMinShippingFee("");
    setMaxShippingFee("");
    setReceiverNameFilter("");
    setReceiverPhoneFilter("");
    setShippingMethodIdFilter("");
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
            options={["CASH", "BANK_TRANSFER"] as const}
            getOptionLabel={(option) => {
              const labels: Record<string, string> = {
                CASH: "Tiền mặt",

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
          <Typography variant="subtitle2" fontWeight={600} mt={3} mb={1}>
            Tiền hàng (subtotal)
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minSubTotal}
              onChange={(e) => setMinSubTotal(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxSubTotal}
              onChange={(e) => setMaxSubTotal(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight={600} mt={3} mb={1}>
            Giảm giá
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minDiscount}
              onChange={(e) => setMinDiscount(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxDiscount}
              onChange={(e) => setMaxDiscount(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight={600} mt={3} mb={1}>
            Phí vận chuyển
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minShippingFee}
              onChange={(e) => setMinShippingFee(e.target.value)}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxShippingFee}
              onChange={(e) => setMaxShippingFee(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>

          <TextField
            label="Mã Voucher"
            value={voucherCodeFilter}
            onChange={(e) => setVoucherCodeFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2, mt: 2 }}
          />

          <Box display="flex" gap={1} mb={2}>
            <TextField
              label="Người nhận"
              value={receiverNameFilter}
              onChange={(e) => setReceiverNameFilter(e.target.value)}
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="SĐT người nhận"
              value={receiverPhoneFilter}
              onChange={(e) => setReceiverPhoneFilter(e.target.value)}
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Autocomplete
            size="small"
            options={shippingMethods}
            getOptionLabel={(o: any) => o.name || o._id}
            value={
              shippingMethods.find((s) => s._id === shippingMethodIdFilter) ||
              null
            }
            onChange={(_, v) => setShippingMethodIdFilter(v?._id || "")}
            renderInput={(params) => (
              <TextField {...params} label="Phương thức vận chuyển" />
            )}
            sx={{ mb: 2 }}
          />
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
