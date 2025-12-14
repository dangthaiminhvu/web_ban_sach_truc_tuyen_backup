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
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
// Không cần import AuthorAddModal vì thùng rác không có thêm mới
import type { Author } from "../../../../../types/Author";
import { authorService } from "../../../../../services/authorService";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { Filter, RotateCcw, ArrowLeft, X } from "lucide-react"; // Đổi icon Pencil/Plus/Trash thành RotateCcw, ArrowLeft
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom"; // Thêm hook điều hướng

const AuthorTrash: React.FC = () => {
  const navigate = useNavigate();

  // --- 1. SETUP & STATE (GIỐNG HỆT AdminAuthors) ---
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // State nhập liệu filter
  const [searchValue, setSearchValue] = useState("");
  const [firstNameFilter, setFirstNameFilter] = useState("");
  const [lastNameFilter, setLastNameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState<
    "MALE" | "FEMALE" | "OTHER" | ""
  >("");
  const [minDateOfBirth, setMinDateOfBirth] = useState("");
  const [maxDateOfBirth, setMaxDateOfBirth] = useState("");

  // Biến Debounced
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedFirstName = useDebounce(firstNameFilter, 400);
  const debouncedLastName = useDebounce(lastNameFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedGender = useDebounce(genderFilter, 400);
  const debouncedMinDob = useDebounce(minDateOfBirth, 400);
  const debouncedMaxDob = useDebounce(maxDateOfBirth, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const notification = useNotification();

  // --- 2. FETCH DATA (KHÁC: Gọi API Trash) ---
  const fetchAuthors = async () => {
    setLoading(true);
    try {
      // Gọi API lấy danh sách đã xóa (giả định service có hàm getTrash hoặc truyền params)
      const res = await authorService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        firstName: debouncedFirstName || undefined,
        lastName: debouncedLastName || undefined,
        email: debouncedEmail || undefined,
        address: debouncedAddress || undefined,
        gender: debouncedGender || undefined,
        minDateOfBirth: debouncedMinDob || undefined,
        maxDateOfBirth: debouncedMaxDob || undefined,
      });
      if (res.success) {
        setAuthors(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải thùng rác tác giả:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được dữ liệu thùng rác."
      );
    } finally {
      setLoading(false);
    }
  };

  // --- 3. USE EFFECT (GIỐNG HỆT AdminAuthors) ---
  /* COPY 2 CÁI useEffect TỪ AdminAuthors */
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedFirstName,
    debouncedLastName,
    debouncedEmail,
    debouncedAddress,
    debouncedGender,
    debouncedMinDob,
    debouncedMaxDob,
    pageSize,
  ]);

  useEffect(() => {
    fetchAuthors();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedFirstName,
    debouncedLastName,
    debouncedEmail,
    debouncedAddress,
    debouncedGender,
    debouncedMinDob,
    debouncedMaxDob,
  ]);
  /* KẾT THÚC COPY ĐOẠN 3 */

  // --- 4. HANDLERS (MỚI: Khôi phục thay vì Xóa/Sửa) ---

  // Khôi phục nhiều
  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Bạn muốn khôi phục ${selectedIds.length} tác giả đã chọn?`
      )
    )
      return;

    try {
      // Giả định service có hàm restore
      await Promise.all(selectedIds.map((id) => authorService.restore(id)));

      const restoredCount = selectedIds.length;
      setAuthors((prev) => prev.filter((a) => !selectedIds.includes(a._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục thành công ${restoredCount} tác giả.`
      );
      // Gọi lại fetch để cập nhật lại danh sách chuẩn nhất
      fetchAuthors();
    } catch (err: any) {
      console.error("Lỗi khôi phục tác giả:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Khôi phục thất bại."
      );
    }
  };

  // Khôi phục 1 dòng (dùng cho icon trong bảng)
  const handleRestoreOne = async (id: string) => {
    try {
      await authorService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục tác giả.");
      fetchAuthors();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  // --- 5. FILTER HANDLERS (GIỐNG HỆT AdminAuthors) ---
  /* COPY CÁC HÀM: handleRemoveFilter, handleResetFilters, activeFilters TỪ AdminAuthors */
  const handleRemoveFilter = (key: string) => {
    // ... Copy nội dung hàm này từ AdminAuthors ...
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "firstName":
        setFirstNameFilter("");
        break;
      case "lastName":
        setLastNameFilter("");
        break;
      case "email":
        setEmailFilter("");
        break;
      case "address":
        setAddressFilter("");
        break;
      case "gender":
        setGenderFilter("");
        break;
      case "dob":
        setMinDateOfBirth("");
        setMaxDateOfBirth("");
        break;
    }
  };

  const handleResetFilters = () => {
    // ... Copy nội dung hàm này từ AdminAuthors ...
    setSearchValue("");
    setFirstNameFilter("");
    setLastNameFilter("");
    setEmailFilter("");
    setAddressFilter("");
    setGenderFilter("");
    setMinDateOfBirth("");
    setMaxDateOfBirth("");
  };

  const activeFilters = useMemo(() => {
    // ... Copy nội dung hàm này từ AdminAuthors ...
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (firstNameFilter)
      filters.push({ key: "firstName", label: `Họ: ${firstNameFilter}` });
    if (lastNameFilter)
      filters.push({ key: "lastName", label: `Tên: ${lastNameFilter}` });
    if (emailFilter)
      filters.push({ key: "email", label: `Email: ${emailFilter}` });
    if (addressFilter)
      filters.push({ key: "address", label: `Địa chỉ: ${addressFilter}` });
    if (genderFilter)
      filters.push({ key: "gender", label: `Giới tính: ${genderFilter}` });
    if (minDateOfBirth || maxDateOfBirth) {
      filters.push({
        key: "dob",
        label: `Ngày sinh: ${minDateOfBirth || "..."} → ${
          maxDateOfBirth || "..."
        }`,
      });
    }
    return filters;
  }, [
    searchValue,
    firstNameFilter,
    lastNameFilter,
    emailFilter,
    addressFilter,
    genderFilter,
    minDateOfBirth,
    maxDateOfBirth,
  ]);
  /* KẾT THÚC COPY ĐOẠN 5 */

  // --- 6. COLUMNS (SỬA CỘT ACTIONS) ---
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      {
        id: "fullName",
        label: "Tên tác giả",
        flex: 1,
        renderCell: (params) => (
          <span>
            {`${params.row.firstName || ""} ${
              params.row.lastName || ""
            }`.trim()}
          </span>
        ),
      },
      { id: "email", label: "Email", flex: 1 },
      { id: "address", label: "Địa chỉ", flex: 1 },
      {
        id: "birthYear",
        label: "Năm sinh",
        flex: 1,
        renderCell: (params) =>
          params.row.dateOfBirth ? (
            <span>{new Date(params.row.dateOfBirth).getFullYear()}</span>
          ) : (
            <span>-</span>
          ),
      },
      {
        id: "gender",
        label: "Giới tính",
        renderCell: (params: any) => {
          // Copy logic render Chip giới tính từ AdminAuthors
          const genderMap: Record<
            string,
            { label: string; color: "primary" | "info" | "default" }
          > = {
            MALE: { label: "NAM", color: "primary" },
            FEMALE: { label: "NỮ", color: "info" },
            OTHER: { label: "KHÁC", color: "default" },
          };
          const g = params.row.gender;
          if (!g) return null;
          return (
            <Chip
              label={genderMap[g].label}
              color={genderMap[g].color}
              size="small"
              variant="outlined"
              sx={{ minWidth: 80 }}
            />
          );
        },
      },
    ];

    // Cột Hành động: CHỈ CÓ KHÔI PHỤC (Dùng quyền update)
    if (can("authors", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Khôi phục",
        renderCell: (params) => (
          <Tooltip title="Khôi phục tác giả này">
            <IconButton
              onClick={() => handleRestoreOne(params.row._id)}
              color="success" // Màu xanh lá cho khôi phục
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
      {/* Header: Sửa lại nút bấm */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box display="flex" alignItems="center" gap={1}>
          {/* Nút quay lại */}
          <Button
            startIcon={<ArrowLeft size={20} />}
            onClick={() => navigate("/admin/authors")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Tác giả
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {/* Nút Khôi phục nhiều */}
          {can("authors", "update") && (
            <Button
              variant="contained"
              color="success" // Màu xanh cho khôi phục
              disabled={selectedIds.length === 0}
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

      {/* Active Filters (GIỐNG HỆT AdminAuthors) */}
      {/* COPY ĐOẠN RENDER {activeFilters.length > 0 ? (...) : (...)} */}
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

      {/* Table (GIỐNG HỆT AdminAuthors) */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          rows={authors}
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

      {/* Filter Drawer (GIỐNG HỆT AdminAuthors) */}
      {/* COPY NGUYÊN CÁI <Drawer ...> ... </Drawer> */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 380, p: 3 }}>
          {/* ... Nội dung bên trong Drawer giống hệt AdminAuthors ... */}
          {/* COPY TỪ <Box display="flex"...> ĐẾN HẾT NÚT Reset */}
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>
          <TextField
            label="Tìm kiếm theo họ và tên"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Họ"
            value={firstNameFilter}
            onChange={(e) => setFirstNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tên"
            value={lastNameFilter}
            onChange={(e) => setLastNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Email"
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Địa chỉ"
            value={addressFilter}
            onChange={(e) => setAddressFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <Autocomplete
            size="small"
            options={["MALE", "FEMALE", "OTHER"]}
            value={genderFilter}
            onChange={(_, v) => setGenderFilter((v as any) || "")}
            renderInput={(params) => (
              <TextField {...params} label="Giới tính" />
            )}
            sx={{ mb: 2 }}
          />
          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mt: 2, mb: 2 }}
          >
            Ngày sinh
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="date"
              label="Từ"
              value={minDateOfBirth}
              onChange={(e) => setMinDateOfBirth(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="date"
              label="Đến"
              value={maxDateOfBirth}
              onChange={(e) => setMaxDateOfBirth(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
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

      {/* KHÔNG CÓ MODAL VÌ KHÔNG EDIT/ADD */}
    </Box>
  );
};

export default AuthorTrash;
