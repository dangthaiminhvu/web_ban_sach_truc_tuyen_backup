import React, { useEffect, useMemo, useState } from "react";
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

import { Filter, RotateCcw, ArrowLeft, X } from "lucide-react"; // Icon mới

import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { bannerService } from "../../../../../services/bannerService";
import type { Banner } from "../../../../../types/Banner";
import { usePermissions } from "../../../../../hooks/usePermissions";
import useDebounce from "../../../../../hooks/useDebounce";
import type { ColumnDef } from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import CustomDataGrid from "../../../../../components/common/CustomDataGrid/CustomDataGrid";

// Config dayjs (Copy nếu bên AdminBanners chưa config global)
dayjs.extend(utc);
dayjs.extend(timezone);

const BannerTrash: React.FC = () => {
  const navigate = useNavigate();

  // --- 1. SETUP & STATE (GIỐNG HỆT AdminBanners) ---
  /* COPY TỪ DÒNG: const storedUser ... ĐẾN HẾT ĐOẠN KHAI BÁO STATE (Trừ openModal, editData) */
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [searchValue, setSearchValue] = useState("");
  const debouncedSearch = useDebounce(searchValue, 400);

  const [titleFilter, setTitleFilter] = useState("");
  const [linkUrlFilter, setLinkUrlFilter] = useState("");
  const [positionFilter, setPositionFilter] = useState("");
  const [isActiveFilter, setIsActiveFilter] = useState<"true" | "false" | "">(
    ""
  );
  const [minStartDate, setMinStartDate] = useState("");
  const [maxStartDate, setMaxStartDate] = useState("");
  const [minEndDate, setMinEndDate] = useState("");
  const [maxEndDate, setMaxEndDate] = useState("");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();
  /* KẾT THÚC COPY ĐOẠN 1 */

  // --- 2. FETCH DATA (KHÁC: Gọi API Trash) ---
  const fetchBanners = async () => {
    setLoading(true);
    try {
      // Gọi API lấy danh sách banner trong thùng rác
      const res = await bannerService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        title: titleFilter || undefined,
        linkUrl: linkUrlFilter || undefined,
        position: positionFilter || undefined,
        isActive: isActiveFilter === "" ? undefined : isActiveFilter === "true",
        minStartDate: minStartDate || undefined,
        maxStartDate: maxStartDate || undefined,
        minEndDate: minEndDate || undefined,
        maxEndDate: maxEndDate || undefined,
      });

      if (res.success) {
        setBanners(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải thùng rác banner:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách thùng rác"
      );
    } finally {
      setLoading(false);
    }
  };

  // --- 3. USE EFFECT (GIỐNG HỆT AdminBanners) ---
  /* COPY 2 cái useEffect TỪ AdminBanners */
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    titleFilter,
    linkUrlFilter,
    positionFilter,
    isActiveFilter,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
    pageSize,
  ]);

  useEffect(() => {
    fetchBanners();
  }, [
    page,
    pageSize,
    debouncedSearch,
    titleFilter,
    linkUrlFilter,
    positionFilter,
    isActiveFilter,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
  ]);
  /* KẾT THÚC COPY ĐOẠN 3 */

  // --- 4. HANDLERS (MỚI: KHÔI PHỤC) ---

  // Khôi phục nhiều
  const handleRestoreSelected = async () => {
    if (!selectedIds.length) return;
    if (
      !window.confirm(
        `Bạn muốn khôi phục ${selectedIds.length} banner đã chọn?`
      )
    )
      return;

    try {
      // Gọi API restore
      await Promise.all(selectedIds.map((id) => bannerService.restore(id)));

      setBanners((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} banner.`
      );
      fetchBanners(); // Refresh lại
    } catch (err: any) {
      console.error("Khôi phục thất bại:", err);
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
      await bannerService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục banner.");
      fetchBanners();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  // --- 5. FILTER HANDLERS (GIỐNG HỆT AdminBanners) ---
  /* COPY CÁC HÀM: handleRemoveFilter, handleResetFilters, activeFilters TỪ AdminBanners */
  const handleRemoveFilter = (key: string) => {
    // ... Copy nội dung hàm này từ AdminBanners ...
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "title":
        setTitleFilter("");
        break;
      case "linkUrl":
        setLinkUrlFilter("");
        break;
      case "position":
        setPositionFilter("");
        break;
      case "isActive":
        setIsActiveFilter("");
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
    setTitleFilter("");
    setLinkUrlFilter("");
    setPositionFilter("");
    setIsActiveFilter("");
    setMinStartDate("");
    setMaxStartDate("");
    setMinEndDate("");
    setMaxEndDate("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (titleFilter)
      filters.push({ key: "title", label: `Tiêu đề: ${titleFilter}` });
    if (linkUrlFilter)
      filters.push({ key: "linkUrl", label: `Link: ${linkUrlFilter}` });
    if (positionFilter)
      filters.push({ key: "position", label: `Vị trí: ${positionFilter}` });
    if (isActiveFilter !== "") {
      filters.push({
        key: "isActive",
        label: isActiveFilter === "true" ? "ĐANG HIỂN THỊ" : "ĐANG ẨN",
      });
    }
    if (minStartDate || maxStartDate)
      filters.push({
        key: "startDate",
        label: `Bắt đầu: ${minStartDate || "..."} → ${maxStartDate || "..."}`,
      });
    if (minEndDate || maxEndDate)
      filters.push({
        key: "endDate",
        label: `Kết thúc: ${minEndDate || "..."} → ${maxEndDate || "..."}`,
      });
    return filters;
  }, [
    searchValue,
    titleFilter,
    linkUrlFilter,
    positionFilter,
    isActiveFilter,
    minStartDate,
    maxStartDate,
    minEndDate,
    maxEndDate,
  ]);

  const columns: ColumnDef[] = useMemo(() => {
    const cols: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      { id: "title", label: "Tiêu đề", flex: 1 },
      {
        id: "imageUrl",
        label: "Ảnh",
        renderCell: (p) =>
          p.row.imageUrl ? (
            <img
              src={p.row.imageUrl}
              alt=""
              style={{ height: 60, borderRadius: 4 }}
            />
          ) : (
            "-"
          ),
      },
      { id: "linkUrl", label: "Liên kết", flex: 1 },
      { id: "position", label: "Vị trí", flex: 1 },
      {
        id: "startDate",
        label: "Bắt đầu",
        renderCell: (p) =>
          p.row.startDate
            ? dayjs
                .utc(p.row.startDate)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "-",
      },
      {
        id: "endDate",
        label: "Kết thúc",
        renderCell: (p) =>
          p.row.endDate
            ? dayjs
                .utc(p.row.endDate)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "-",
      },
      {
        id: "isActive",
        label: "Trạng thái cũ",
        renderCell: (p) => (
          <Chip
            label={p.row.isActive ? "ĐANG HIỂN THỊ" : "ĐANG ẨN"}
            color={p.row.isActive ? "success" : "default"}
            size="small"
            sx={{ fontWeight: 600, minWidth: 110 }}
          />
        ),
      },
    ];

    if (can("banners", "update")) {
      cols.push({
        id: "actions",
        label: "Khôi phục",
        renderCell: (p) => (
          <Tooltip title="Khôi phục banner này">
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

    return cols;
  }, [can]);

  // --- 7. RENDER ---
  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate("/admin/banners")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Banner
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {/* Nút Khôi phục đã chọn */}
          {can("banners", "update") && (
            <Button
              variant="contained"
              color="success"
              disabled={!selectedIds.length}
              onClick={handleRestoreSelected}
              startIcon={<RotateCcw size={20} />}
            >
              Khôi phục đã chọn
            </Button>
          )}

          {/* Nút Lọc (Giữ nguyên) */}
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
          rows={banners}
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
              Bộ lọc banner
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm (tiêu đề, link...)"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tiêu đề"
            value={titleFilter}
            onChange={(e) => setTitleFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Link URL"
            value={linkUrlFilter}
            onChange={(e) => setLinkUrlFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Vị trí (VD: home-top)"
            value={positionFilter}
            onChange={(e) => setPositionFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete<"true" | "false" | "">
            size="small"
            options={["true", "false"] as const}
            getOptionLabel={(o) => (o === "true" ? "ĐANG HIỂN THỊ" : "ĐANG ẨN")}
            value={isActiveFilter}
            onChange={(_, v) => setIsActiveFilter(v ?? "")}
            renderInput={(p) => <TextField {...p} label="Trạng thái" />}
            sx={{ mb: 2 }}
          />

          <Typography variant="subtitle2" fontWeight={600} mt={2} mb={2}>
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

          <Typography variant="subtitle2" fontWeight={600} mt={2} mb={2}>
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

export default BannerTrash;
