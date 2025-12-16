import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";
import { Filter, Plus, Trash2, X } from "lucide-react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

import type { Order } from "../../../types/Order";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { orderService } from "../../../services/orderService";
import OrderAddModal from "./components/OrderAddModal/OrderAddModal";
import OrderDetailViewModal from "./components/OrderDetailViewModal/OrderDetailViewModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { Eye, Pencil } from "lucide-react";
import theme from "../../../themes/theme";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import { PublishedWithChanges } from "@mui/icons-material";
import OrderStatusModal from "./components/OrderStatusModal/OrderStatusModal";
import useDebounce from "../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";
import type { Voucher } from "../../../types/Voucher";
import { voucherService } from "../../../services/voucherService";

const AdminOrders: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  // Data & pagination
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Search & debounce
  const [searchValue, setSearchValue] = useState("");
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState<string>("");
  const [accountNameFilter, setAccountNameFilter] = useState<string>("");
  const [shippingAddressFilter, setShippingAddressFilter] =
    useState<string>("");
  const [voucherOptions, setVoucherOptions] = useState<Voucher[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);

  const [minOrderDate, setMinOrderDate] = useState("");
  const [maxOrderDate, setMaxOrderDate] = useState("");
  const [minTotalAmount, setMinTotalAmount] = useState("");
  const [maxTotalAmount, setMaxTotalAmount] = useState("");
  const [voucherCodeFilter, setVoucherCodeFilter] = useState("");
  const debouncedVoucherCode = useDebounce(voucherCodeFilter, 400);
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedAccountName = useDebounce(accountNameFilter, 400);
  const debouncedShippingAddress = useDebounce(shippingAddressFilter, 400);
  const debouncedMinTotal = useDebounce(minTotalAmount, 400);
  const debouncedMaxTotal = useDebounce(maxTotalAmount, 400);

  // UI states
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Order | null>(null);
  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [openStatusModal, setOpenStatusModal] = useState(false);
  const [selectedOrderForStatus, setSelectedOrderForStatus] =
    useState<Order | null>(null);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  // Reset page khi filter thay đổi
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
    if (filterDrawerOpen && voucherOptions.length === 0) {
      const fetchVouchers = async () => {
        setLoadingVouchers(true);
        try {
          // Lấy 20 voucher mới nhất để gợi ý
          const res = await voucherService.get(0, 20);
          setVoucherOptions(res?.data || []);
        } catch (err) {
          console.error("Lỗi tải voucher:", err);
        } finally {
          setLoadingVouchers(false);
        }
      };
      fetchVouchers();
    }
  }, [filterDrawerOpen]);

  // Fetch orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.get(page, pageSize, {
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
      });

      if (res.success) {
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
      console.error("Lỗi khi tải đơn hàng:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách đơn hàng."
      );
    } finally {
      setLoading(false);
    }
  };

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
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Order) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleViewDetail = (row: Order) => {
    setSelectedOrder(row);
    setOpenDetailModal(true);
  };

  const handleOpenStatus = (row: Order) => {
    setSelectedOrderForStatus(row);
    setOpenStatusModal(true);
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length || !window.confirm("Xóa các đơn hàng đã chọn?"))
      return;
    try {
      for (const id of selectedIds) await orderService.delete(id);
      setOrders((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);
      setTotalCount((prev) => prev - selectedIds.length);
    } catch (err: any) {
      console.error("Lỗi xóa đơn hàng:", err);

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
    if (statusFilter)
      filters.push({
        key: "status",
        label: `Trạng thái: ${
          {
            PENDING: "CHỜ XỬ LÝ",
            PAID: "ĐÃ THANH TOÁN",
            SHIPPED: "ĐÃ GIAO HÀNG",
            COMPLETED: "HOÀN THÀNH",
            CANCELED: "ĐÃ HỦY",
          }[statusFilter] || statusFilter
        }`,
      });
    if (paymentMethodFilter)
      filters.push({
        key: "paymentMethod",
        label: `PTTT: ${
          {
            CASH: "Tiền mặt",
            CREDIT_CARD: "Thẻ tín dụng",
            BANK_TRANSFER: "Chuyển khoản",
          }[paymentMethodFilter] || paymentMethodFilter
        }`,
      });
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
    if (voucherCodeFilter) {
      filters.push({
        key: "voucherCode",
        label: `Mã Voucher: ${voucherCodeFilter}`,
      });
    }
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
    voucherCodeFilter,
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
        label: "Người đặt",
        flex: 1,
        renderCell: (p) => <span>{p.row.customer?.name || "Khách lẻ"}</span>,
      },
      {
        id: "receiverInfo", // Đặt ID chung là thông tin người nhận
        label: "Người nhận",
        flex: 1,
        renderCell: (params: any) => {
          // Logic: Ưu tiên lấy Snapshot (receiverName/Phone), nếu đơn cũ không có thì lấy từ Account
          const name =
            params.row.receiverName || params.row.account?.username || "";
          const phone =
            params.row.receiverPhone || params.row.account?.phone || "";

          return (
            <Box display="flex" flexDirection="column" justifyContent="center">
              <Typography variant="body2" fontWeight={500}>
                {name}
              </Typography>
              {phone && (
                <Typography variant="caption" color="text.secondary">
                  {phone}
                </Typography>
              )}
            </Box>
          );
        },
      },
      {
        id: "orderDate",
        label: "Ngày đặt",
        flex: 1,
        renderCell: (p) => dayjs(p.row.orderDate).format("DD/MM/YYYY HH:mm"),
      },
      {
        id: "voucher",
        label: "Voucher",
        flex: 2,
        renderCell: (p) => {
          const voucher = p.row.voucher;
          const discount = p.row.discountAmount;

          if (!voucher || !discount) {
            return (
              <Typography variant="caption" color="text.secondary">
                -
              </Typography>
            );
          }

          // Lấy mã code an toàn
          const code = voucher?.code ? voucher.code : String(voucher);

          // Format số tiền
          const formattedDiscount = `-${new Intl.NumberFormat("vi-VN").format(
            discount
          )}đ`;

          return (
            <Chip
              label={
                <Box display="flex" alignItems="center" gap={0.5}>
                  {/* Phần Mã Voucher */}
                  <span>{code}</span>
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{
                      color: "success.main",
                      fontWeight: "bold",
                      fontSize: "inherit",
                    }}
                  >
                    {formattedDiscount}
                  </Typography>
                </Box>
              }
              size="small"
              color="primary"
              variant="outlined"
              sx={{
                height: 24,
                fontSize: "11px",
                minWidth: 140,
                justifyContent: "center",
              }}
            />
          );
        },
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

    if (can("orders", "update")) {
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
      baseColumns.push({
        id: "status_edit",
        label: "Xử lý",
        renderCell: (p) => (
          <PublishedWithChanges
            onClick={() => handleOpenStatus(p.row)}
            style={{ cursor: "pointer", color: theme.palette.warning.main }}
          />
        ),
      });
    }

    if (can("orders", "read")) {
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
          Danh sách đơn hàng
        </Typography>
        <Box display="flex" gap={2}>
          {can("orders", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm đơn hàng
            </Button>
          )}
          {can("orders", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={!selectedIds.length}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Xóa đã chọn
            </Button>
          )}
          {can("orders", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/orders/trash")}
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
              <X />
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

          <Autocomplete
            size="small"
            fullWidth
            sx={{ mb: 2 }}
            loading={loadingVouchers}
            options={voucherOptions}
            // Hiển thị: Mã code - Mô tả (hoặc giảm bao nhiêu %)
            getOptionLabel={(option) =>
              `${option.code} - ${
                option.discountType === "PERCENTAGE"
                  ? `Giảm ${option.discountValue}%`
                  : `Giảm ${option.discountValue.toLocaleString()}đ`
              }`
            }
            // So sánh giá trị để highlight đúng item
            isOptionEqualToValue={(option, value) => option.code === value.code}
            value={
              voucherOptions.find((v) => v.code === voucherCodeFilter) || null
            }
            onChange={(_, newValue) => {
              // Khi chọn, ta chỉ lấy cái .code để lưu vào state lọc
              setVoucherCodeFilter(newValue ? newValue.code : "");
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Mã giảm giá (Voucher)"
                placeholder="Chọn hoặc tìm mã..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loadingVouchers ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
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
      <OrderAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchOrders();
          setOpenModal(false);
        }}
      />

      <OrderDetailViewModal
        open={openDetailModal}
        onClose={() => {
          setOpenDetailModal(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={fetchOrders}
      />

      {/* Modal Cập nhật trạng thái mới */}
      <OrderStatusModal
        open={openStatusModal}
        onClose={() => setOpenStatusModal(false)}
        order={selectedOrderForStatus}
        onSuccess={() => {
          fetchOrders();
        }}
      />
    </Box>
  );
};

export default AdminOrders;
