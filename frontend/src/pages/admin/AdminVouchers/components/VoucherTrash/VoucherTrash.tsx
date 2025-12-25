import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useEffect, useMemo, useState } from "react";
import type { Voucher } from "../../../../../types/Voucher";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { voucherService } from "../../../../../services/voucherService";
import type { ColumnDef } from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import {
  Autocomplete,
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
import { ArrowLeft, Filter, RotateCcw, X } from "lucide-react";
import CustomDataGrid from "../../../../../components/common/CustomDataGrid/CustomDataGrid";

const VoucherTrash: React.FC = () => {
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [codeFilter, setCodeFilter] = useState("");
  const [descriptionFilter, setDescriptionFilter] = useState("");
  const [discountTypeFilter, setDiscountTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<"true" | "false" | "">(
    ""
  );

  // Number Filters
  const [minDiscountValue, setMinDiscountValue] = useState<number | "">("");
  const [maxDiscountValue, setMaxDiscountValue] = useState<number | "">("");
  const [minMinOrderAmount, setMinMinOrderAmount] = useState<number | "">("");
  const [maxMinOrderAmount, setMaxMinOrderAmount] = useState<number | "">("");
  const [minMaxDiscount, setMinMaxDiscount] = useState<number | "">("");
  const [maxMaxDiscount, setMaxMaxDiscount] = useState<number | "">("");
  const [minQuantity, setMinQuantity] = useState<number | "">("");
  const [maxQuantity, setMaxQuantity] = useState<number | "">("");
  const [minUsageLimit, setMinUsageLimit] = useState<number | "">("");
  const [maxUsageLimit, setMaxUsageLimit] = useState<number | "">("");
  const [minUsedCount, setMinUsedCount] = useState<number | "">("");
  const [maxUsedCount, setMaxUsedCount] = useState<number | "">("");

  // Date Filters
  const [minStartDate, setMinStartDate] = useState("");
  const [maxStartDate, setMaxStartDate] = useState("");
  const [minEndDate, setMinEndDate] = useState("");
  const [maxEndDate, setMaxEndDate] = useState("");

  // Debounce
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedCode = useDebounce(codeFilter, 400);
  const debouncedDescription = useDebounce(descriptionFilter, 400);
  const debouncedMinDiscountValue = useDebounce(minDiscountValue, 400);
  const debouncedMaxDiscountValue = useDebounce(maxDiscountValue, 400);
  const debouncedMinMinOrderAmount = useDebounce(minMinOrderAmount, 400);
  const debouncedMaxMinOrderAmount = useDebounce(maxMinOrderAmount, 400);
  const debouncedMinMaxDiscount = useDebounce(minMaxDiscount, 400);
  const debouncedMaxMaxDiscount = useDebounce(maxMaxDiscount, 400);
  const debouncedMinQuantity = useDebounce(minQuantity, 400);
  const debouncedMaxQuantity = useDebounce(maxQuantity, 400);
  const debouncedMinUsageLimit = useDebounce(minUsageLimit, 400);
  const debouncedMaxUsageLimit = useDebounce(maxUsageLimit, 400);
  const debouncedMinUsedCount = useDebounce(minUsedCount, 400);
  const debouncedMaxUsedCount = useDebounce(maxUsedCount, 400);

  const notification = useNotification();
  const fetchVouchers = async () => {
    setLoading(true);
    try {
      // Gọi API getTrash
      const res = await voucherService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        code: debouncedCode || undefined,
        description: debouncedDescription || undefined,
        minDiscountValue:
          debouncedMinDiscountValue === ""
            ? undefined
            : Number(debouncedMinDiscountValue),
        maxDiscountValue:
          debouncedMaxDiscountValue === ""
            ? undefined
            : Number(debouncedMaxDiscountValue),
        minMinOrderAmount:
          debouncedMinMinOrderAmount === ""
            ? undefined
            : Number(debouncedMinMinOrderAmount),
        maxMinOrderAmount:
          debouncedMaxMinOrderAmount === ""
            ? undefined
            : Number(debouncedMaxMinOrderAmount),
        minMaxDiscount:
          debouncedMinMaxDiscount === ""
            ? undefined
            : Number(debouncedMinMaxDiscount),
        maxMaxDiscount:
          debouncedMaxMaxDiscount === ""
            ? undefined
            : Number(debouncedMaxMaxDiscount),
        minQuantity:
          debouncedMinQuantity === ""
            ? undefined
            : Number(debouncedMinQuantity),
        maxQuantity:
          debouncedMaxQuantity === ""
            ? undefined
            : Number(debouncedMaxQuantity),
        minUsageLimit:
          debouncedMinUsageLimit === ""
            ? undefined
            : Number(debouncedMinUsageLimit),
        maxUsageLimit:
          debouncedMaxUsageLimit === ""
            ? undefined
            : Number(debouncedMaxUsageLimit),
        minUsedCount:
          debouncedMinUsedCount === ""
            ? undefined
            : Number(debouncedMinUsedCount),
        maxUsedCount:
          debouncedMaxUsedCount === ""
            ? undefined
            : Number(debouncedMaxUsedCount),
        discountType: discountTypeFilter || undefined,
        status: statusFilter || undefined,
        isActive: isActiveFilter === "" ? undefined : isActiveFilter === "true",
        minStartDate: minStartDate || undefined,
        maxStartDate: maxStartDate || undefined,
        minEndDate: minEndDate || undefined,
        maxEndDate: maxEndDate || undefined,
      });

      if (res.success) {
        setVouchers(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải thùng rác voucher:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được dữ liệu."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedCode,
    debouncedDescription,
    discountTypeFilter,
    statusFilter,
    isActiveFilter,
    debouncedMinDiscountValue,
    debouncedMaxDiscountValue,
    debouncedMinMinOrderAmount,
    debouncedMaxMinOrderAmount,
    debouncedMinMaxDiscount,
    debouncedMaxMaxDiscount,
    debouncedMinQuantity,
    debouncedMaxQuantity,
    debouncedMinUsageLimit,
    debouncedMaxUsageLimit,
    debouncedMinUsedCount,
    debouncedMaxUsedCount,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
    pageSize,
  ]);

  useEffect(() => {
    fetchVouchers();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedCode,
    debouncedDescription,
    discountTypeFilter,
    statusFilter,
    isActiveFilter,
    debouncedMinDiscountValue,
    debouncedMaxDiscountValue,
    debouncedMinMinOrderAmount,
    debouncedMaxMinOrderAmount,
    debouncedMinMaxDiscount,
    debouncedMaxMaxDiscount,
    debouncedMinQuantity,
    debouncedMaxQuantity,
    debouncedMinUsageLimit,
    debouncedMaxUsageLimit,
    debouncedMinUsedCount,
    debouncedMaxUsedCount,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
  ]);

  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Bạn muốn khôi phục ${selectedIds.length} voucher đã chọn?`
      )
    )
      return;

    try {
      await Promise.all(selectedIds.map((id) => voucherService.restore(id)));

      setVouchers((prev) => prev.filter((v) => !selectedIds.includes(v._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} voucher.`
      );
      fetchVouchers();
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
      await voucherService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục voucher.");
      fetchVouchers();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  // --- 5. FILTER LOGIC ---
  /* COPY TỪ AdminVouchers: handleRemoveFilter, handleResetFilters, activeFilters */
  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "code":
        setCodeFilter("");
        break;
      case "description":
        setDescriptionFilter("");
        break;
      case "discountType":
        setDiscountTypeFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
      case "isActive":
        setIsActiveFilter("");
        break;
      case "discountValue":
        setMinDiscountValue("");
        setMaxDiscountValue("");
        break;
      case "maxDiscount":
        setMinMaxDiscount("");
        setMaxMaxDiscount("");
        break;
      case "quantity":
        setMinQuantity("");
        setMaxQuantity("");
        break;
      case "usageLimit":
        setMinUsageLimit("");
        setMaxUsageLimit("");
        break;
      case "usedCount":
        setMinUsedCount("");
        setMaxUsedCount("");
        break;
      case "minOrderAmount":
        setMinMinOrderAmount("");
        setMaxMinOrderAmount("");
        break;
      case "startDate":
        setMinStartDate("");
        setMaxStartDate("");
        break;
      case "endDate":
        setMinEndDate("");
        setMaxEndDate("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setCodeFilter("");
    setDescriptionFilter("");
    setDiscountTypeFilter("");
    setStatusFilter("");
    setIsActiveFilter("");
    setMinDiscountValue("");
    setMaxDiscountValue("");
    setMinMinOrderAmount("");
    setMaxMinOrderAmount("");
    setMinMaxDiscount("");
    setMaxMaxDiscount("");
    setMinQuantity("");
    setMaxQuantity("");
    setMinUsageLimit("");
    setMaxUsageLimit("");
    setMinUsedCount("");
    setMaxUsedCount("");
    setMinStartDate("");
    setMaxStartDate("");
    setMinEndDate("");
    setMaxEndDate("");
    setPage(0);
  };

  const activeFilters = useMemo(() => {
    const list: { key: string; label: string }[] = [];
    if (searchValue) list.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (codeFilter) list.push({ key: "code", label: `Mã: ${codeFilter}` });
    if (descriptionFilter)
      list.push({ key: "description", label: `Mô tả: ${descriptionFilter}` });
    if (discountTypeFilter)
      list.push({
        key: "discountType",
        label: `Loại: ${
          discountTypeFilter === "PERCENTAGE" ? "Phần trăm" : "Số tiền"
        }`,
      });
    if (statusFilter)
      list.push({
        key: "status",
        label: `Trạng thái: ${
          statusFilter === "ACTIVE"
            ? "HOẠT ĐỘNG"
            : statusFilter === "EXPIRED"
            ? "HẾT HẠN"
            : "ĐÃ XÓA"
        }`,
      });
    if (isActiveFilter !== "")
      list.push({
        key: "isActive",
        label: isActiveFilter === "true" ? "ĐÃ KÍCH HOẠT" : "CHƯA KÍCH HOẠT",
      });
    if (minDiscountValue !== "" || maxDiscountValue !== "")
      list.push({
        key: "discountValue",
        label: `Giá trị giảm: ${minDiscountValue || "0"} → ${
          maxDiscountValue || "∞"
        }`,
      });
    if (minMinOrderAmount !== "" || maxMinOrderAmount !== "")
      list.push({
        key: "minOrderAmount",
        label: `Đơn tối thiểu: ${
          minMinOrderAmount
            ? Number(minMinOrderAmount).toLocaleString() + "₫"
            : "0₫"
        } → ${
          maxMinOrderAmount
            ? Number(maxMinOrderAmount).toLocaleString() + "₫"
            : "∞"
        }`,
      });
    if (minMaxDiscount !== "" || maxMaxDiscount !== "")
      list.push({
        key: "maxDiscount",
        label: `Giảm tối đa: ${
          minMaxDiscount ? Number(minMaxDiscount).toLocaleString() + "₫" : "0₫"
        } → ${
          maxMaxDiscount ? Number(maxMaxDiscount).toLocaleString() + "₫" : "∞"
        }`,
      });
    if (minQuantity !== "" || maxQuantity !== "")
      list.push({
        key: "quantity",
        label: `Số lượng: ${minQuantity || 0} → ${maxQuantity || "∞"}`,
      });
    if (minUsageLimit !== "" || maxUsageLimit !== "")
      list.push({
        key: "usageLimit",
        label: `Giới hạn / người: ${minUsageLimit || 0} → ${
          maxUsageLimit || "∞"
        }`,
      });
    if (minUsedCount !== "" || maxUsedCount !== "")
      list.push({
        key: "usedCount",
        label: `Đã dùng: ${minUsedCount || 0} → ${maxUsedCount || "∞"}`,
      });
    if (minStartDate || maxStartDate)
      list.push({
        key: "startDate",
        label: `Bắt đầu: ${
          minStartDate
            ? new Date(minStartDate).toLocaleDateString("vi-VN")
            : "..."
        } → ${
          maxStartDate
            ? new Date(maxStartDate).toLocaleDateString("vi-VN")
            : "..."
        }`,
      });
    if (minEndDate || maxEndDate)
      list.push({
        key: "endDate",
        label: `Kết thúc: ${
          minEndDate ? new Date(minEndDate).toLocaleDateString("vi-VN") : "..."
        } → ${
          maxEndDate ? new Date(maxEndDate).toLocaleDateString("vi-VN") : "..."
        }`,
      });
    return list;
  }, [
    searchValue,
    codeFilter,
    descriptionFilter,
    discountTypeFilter,
    statusFilter,
    isActiveFilter,
    minDiscountValue,
    maxDiscountValue,
    minMinOrderAmount,
    maxMinOrderAmount,
    minMaxDiscount,
    maxMaxDiscount,
    minQuantity,
    maxQuantity,
    minUsageLimit,
    maxUsageLimit,
    minUsedCount,
    maxUsedCount,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
  ]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      { id: "code", label: "Mã voucher", flex: 1 },
      { id: "description", label: "Mô tả", flex: 2 },
      { id: "discountType", label: "Loại giảm", flex: 1 },
      {
        id: "discountValue",
        label: "Giá trị giảm",
        flex: 1,
        renderCell: (params: any) =>
          params.row.discountType === "PERCENTAGE"
            ? `${params.row.discountValue}%`
            : `${params.row.discountValue.toLocaleString()}₫`,
      },
      { id: "minOrderAmount", label: "Đơn tối thiểu", flex: 1 },
      { id: "quantity", label: "Số lượng", flex: 0.7 },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => {
          const map: any = {
            ACTIVE: { label: "HOẠT ĐỘNG", color: "success" },
            EXPIRED: { label: "HẾT HẠN", color: "warning" },
            DELETED: { label: "ĐÃ XÓA", color: "default" },
          };
          const info = map[params.row.status] || map["DELETED"];
          return (
            <Chip
              label={info.label}
              color={info.color}
              size="small"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      { id: "maxDiscount", label: "Giảm tối đa", flex: 1 },
      { id: "usageLimit", label: "Giới hạn sử dụng", flex: 1 },
      { id: "usedCount", label: "Số lượt đã sử dụng", flex: 1 },
      {
        id: "isActive",
        label: "Kích hoạt",
        flex: 1,
        renderCell: (params: any) => (
          <Chip
            label={params.row.isActive ? "ĐÃ KÍCH HOẠT" : "CHƯA KÍCH HOẠT"}
            color={params.row.isActive ? "success" : "default"}
            size="small"
            sx={{ minWidth: 100 }}
          />
        ),
      },
      {
        id: "startDate",
        label: "Ngày bắt đầu",
        flex: 1,
        renderCell: (params: any) =>
          params.row.startDate
            ? new Date(params.row.startDate).toLocaleDateString("vi-VN")
            : "-",
      },
      {
        id: "endDate",
        label: "Ngày kết thúc",
        flex: 1,
        renderCell: (params: any) =>
          params.row.endDate
            ? new Date(params.row.endDate).toLocaleDateString("vi-VN")
            : "-",
      },
    ];

    if (can("vouchers", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Khôi phục",
        renderCell: (params: any) => (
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
            onClick={() => navigate("/admin/vouchers")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Voucher
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {can("vouchers", "update") && (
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
          rows={vouchers}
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
              Bộ lọc voucher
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
            label="Mã voucher"
            value={codeFilter}
            onChange={(e) => setCodeFilter(e.target.value)}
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
          <Autocomplete
            size="small"
            options={["PERCENTAGE", "FIXED"]}
            getOptionLabel={(o) =>
              o === "PERCENTAGE" ? "Phần trăm" : "Số tiền cố định"
            }
            value={discountTypeFilter || null}
            onChange={(_, v) => setDiscountTypeFilter(v || "")}
            renderInput={(p) => <TextField {...p} label="Loại giảm giá" />}
            sx={{ mb: 2 }}
          />
          <Autocomplete
            size="small"
            options={["ACTIVE", "EXPIRED", "DELETED"]}
            getOptionLabel={(o) =>
              o === "ACTIVE"
                ? "HOẠT ĐỘNG"
                : o === "EXPIRED"
                ? "HẾT HẠN"
                : "ĐÃ XÓA"
            }
            value={statusFilter || null}
            onChange={(_, v) => setStatusFilter(v || "")}
            renderInput={(p) => <TextField {...p} label="Trạng thái" />}
            sx={{ mb: 2 }}
          />
          <Autocomplete
            size="small"
            options={["true", "false"] as const}
            getOptionLabel={(o) =>
              o === "true" ? "ĐÃ KÍCH HOẠT" : "CHƯA KÍCH HOẠT"
            }
            value={isActiveFilter}
            onChange={(_, v) => setIsActiveFilter(v ?? "")}
            renderInput={(p) => <TextField {...p} label="Kích hoạt" />}
            sx={{ mb: 2 }}
          />

          <Typography fontWeight="bold" mt={2} mb={2}>
            Giá trị giảm
          </Typography>
          <Box display="flex" gap={1} mb={2}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minDiscountValue}
              onChange={(e) =>
                setMinDiscountValue(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              inputProps={{ min: 0 }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxDiscountValue}
              onChange={(e) =>
                setMaxDiscountValue(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              inputProps={{ min: 0 }}
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography fontWeight="bold" mt={2} mb={2}>
            Đơn tối thiểu
          </Typography>
          <Box display="flex" gap={1} mb={2}>
            <TextField
              type="number"
              label="Từ"
              size="small"
              value={minMinOrderAmount}
              onChange={(e) =>
                setMinMinOrderAmount(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              sx={{ flex: 1 }}
            />
            <TextField
              type="number"
              label="Đến"
              size="small"
              value={maxMinOrderAmount}
              onChange={(e) =>
                setMaxMinOrderAmount(
                  e.target.value === "" ? "" : Number(e.target.value)
                )
              }
              sx={{ flex: 1 }}
            />
          </Box>

          {/* ... Copy tiếp các trường number range khác (Giảm tối đa, Số lượng, Giới hạn, Đã dùng...) ... */}
          {/* Bạn có thể copy nốt phần còn lại từ AdminVouchers để đảm bảo đủ filter */}

          <Typography fontWeight="bold" mt={2} mb={2}>
            Ngày bắt đầu
          </Typography>
          <Box display="flex" gap={1} mb={2}>
            <TextField
              type="date"
              label="Từ"
              size="small"
              value={minStartDate}
              onChange={(e) => setMinStartDate(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              type="date"
              label="Đến"
              size="small"
              value={maxStartDate}
              onChange={(e) => setMaxStartDate(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <Typography fontWeight="bold" mt={2} mb={2}>
            Ngày kết thúc
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="date"
              label="Từ"
              size="small"
              value={minEndDate}
              onChange={(e) => setMinEndDate(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              type="date"
              label="Đến"
              size="small"
              value={maxEndDate}
              onChange={(e) => setMaxEndDate(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                setPage(0);
                fetchVouchers();
                setFilterDrawerOpen(false);
              }}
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

export default VoucherTrash;
