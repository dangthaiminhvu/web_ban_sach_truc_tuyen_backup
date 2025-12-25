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
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import AuthorAddModal from "../components/AuthorAddModal/AuthorAddModal";
import type { Author } from "../../../../types/Author";
import { authorService } from "../../../../services/authorService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Filter, Pencil, Plus, Trash2, X } from "lucide-react";
import theme from "../../../../themes/theme";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminAuthors: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // 1. State nhập liệu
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

  // 2. Biến Debounced (Tự động cập nhật sau 400ms)
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedFirstName = useDebounce(firstNameFilter, 400);
  const debouncedLastName = useDebounce(lastNameFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedGender = useDebounce(genderFilter, 400);
  const debouncedMinDob = useDebounce(minDateOfBirth, 400);
  const debouncedMaxDob = useDebounce(maxDateOfBirth, 400);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Author | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const fetchAuthors = async () => {
    setLoading(true);
    try {
      const res = await authorService.get(page, pageSize, {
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
      console.error("Lỗi tải tác giả:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách tác giả."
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
    debouncedFirstName,
    debouncedLastName,
    debouncedEmail,
    debouncedAddress,
    debouncedGender,
    debouncedMinDob,
    debouncedMaxDob,
    pageSize,
  ]);

  // Gọi API khi cần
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

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Author) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các tác giả đã chọn?")) return;
    try {
      await Promise.all(selectedIds.map((id) => authorService.delete(id)));

      const deletedCount = selectedIds.length;
      setAuthors((prev) => prev.filter((a) => !selectedIds.includes(a._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} tác giả.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa tác giả:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  const handleRemoveFilter = (key: string) => {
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

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) => {
          return (
            params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1
          );
        },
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
      {
        id: "email",
        label: "Email",
        flex: 1,
      },
      {
        id: "address",
        label: "Địa chỉ",
        flex: 1,
      },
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

    if (can("authors", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main, // Lấy màu từ theme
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
          Danh sách tác giả
        </Typography>

        <Box display="flex" gap={2}>
          {/* 1. Nút Thêm tác giả */}
          {can("authors", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm tác giả
            </Button>
          )}

          {/* 2. Nút Xóa tác giả */}
          {can("authors", "delete") && (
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

          {/* 3. Nút Thùng rác */}
          {can("authors", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/authors/trash")}
              startIcon={<Trash2 size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thùng rác
            </Button>
          )}

          {/* 4. Nút Lọc (Giữ nguyên size tự động) */}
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

      {/* Filter Drawer */}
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

      {/* Modal */}
      <AuthorAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchAuthors();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminAuthors;
