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

import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import type { ColumnDef } from "../../../../components/common/CustomDataGrid/CustomDataGrid";

import type { BookCover } from "../../../../types/BookCover";
import { bookCoverService } from "../../../../services/bookCoverService";
import BookCoverAddModal from "../components/BookCoverAddModal/BookCoverAddModal";

import { usePermissions } from "../../../../hooks/usePermissions";
import { Filter, Pencil, Plus, Trash2, X } from "lucide-react";
import theme from "../../../../themes/theme";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminBookCovers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [items, setItems] = useState<BookCover[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [descriptionFilter, setDescriptionFilter] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedDescription = useDebounce(descriptionFilter, 400);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<BookCover | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await bookCoverService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        description: debouncedDescription || undefined,
      });
      if (res.success) {
        setItems(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải loại bìa:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách loại bìa."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, debouncedName, debouncedDescription, pageSize]);

  // Gọi API
  useEffect(() => {
    fetchData();
  }, [page, pageSize, debouncedSearch, debouncedName, debouncedDescription]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: BookCover) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các loại bìa đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => bookCoverService.delete(id)));

      const deletedCount = selectedIds.length;
      setItems((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} loại bìa.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa loại bìa:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  const handleRemoveFilter = (key: string) => {
    if (key === "search") setSearchValue("");
    if (key === "name") setNameFilter("");
    if (key === "description") setDescriptionFilter("");
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
    setDescriptionFilter("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter) filters.push({ key: "name", label: `Tên: ${nameFilter}` });
    if (descriptionFilter)
      filters.push({
        key: "description",
        label: `Mô tả: ${descriptionFilter}`,
      });
    return filters;
  }, [searchValue, nameFilter, descriptionFilter]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "name", label: "Tên loại bìa", flex: 1 },
      { id: "description", label: "Mô tả", flex: 1 },
      {
        id: "imageUrl",
        label: "Ảnh minh họa",
        flex: 1,
        renderCell: (params: any) =>
          params.row.imageUrl ? (
            <img
              src={params.row.imageUrl}
              alt="cover"
              style={{ height: 50, borderRadius: 4 }}
            />
          ) : null,
      },
    ];

    if (can("books", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main,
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
          Danh sách loại bìa sách
        </Typography>
        <Box display="flex" gap={2}>
          {can("books", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
            >
              Thêm loại bìa
            </Button>
          )}
          {can("books", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
            >
              Xóa đã chọn
            </Button>
          )}
          {can("books", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/book-covers/trash")}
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
            label="Tìm kiếm theo tên và mô tả"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tên loại bìa"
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
            multiline
            rows={3}
            sx={{ mb: 2 }}
          />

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
      <BookCoverAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchData();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminBookCovers;
