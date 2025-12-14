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
import { ArrowLeft, Filter, RotateCcw, X } from "lucide-react";
import type { BookType } from "../../../../../types/BookType";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../../components/common/CustomDataGrid/CustomDataGrid";
import { bookTypeService } from "../../../../../services/bookTypeService";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const BookTypeTrash: React.FC = () => {
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [bookTypes, setBookTypes] = useState<BookType[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const [searchValue, setSearchValue] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const notification = useNotification();
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [parentNameFilter, setParentNameFilter] = useState("");
  const [parentFilterInput, setParentFilterInput] = useState("");
  const [parentFilterOptions, setParentFilterOptions] = useState<BookType[]>(
    []
  );
  const [parentFilterLoading, setParentFilterLoading] = useState(false);

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedParentNameFilter = useDebounce(parentNameFilter, 400);
  const debouncedParentInput = useDebounce(parentFilterInput, 400);

  useEffect(() => {
    const fetchParents = async () => {
      if (!debouncedParentInput.trim() && !debouncedParentNameFilter) {
        setParentFilterOptions([]);
        return;
      }
      setParentFilterLoading(true);
      try {
        const res = await bookTypeService.get(0, 20, {
          search: debouncedParentInput || undefined,
        });
        setParentFilterOptions(res.data || []);
      } catch (err: any) {
        console.error("Lỗi tải danh sách parent:", err);
        setParentFilterOptions([]);
      } finally {
        setParentFilterLoading(false);
      }
    };
    fetchParents();
  }, [debouncedParentInput]);

  const fetchBookTypes = async () => {
    setLoading(true);
    try {
      const res = await bookTypeService.getTrash(page, pageSize, {
        search: debouncedSearch || undefined,
        parentName: debouncedParentNameFilter || undefined,
      });
      if (res.success) {
        setBookTypes(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải thùng rác:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được dữ liệu thùng rác."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [debouncedSearch, debouncedParentNameFilter, pageSize]);

  useEffect(() => {
    fetchBookTypes();
  }, [page, pageSize, debouncedSearch, debouncedParentNameFilter]);

  const handleRestoreSelected = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Bạn muốn khôi phục ${selectedIds.length} thể loại đã chọn?`
      )
    )
      return;

    try {
      await Promise.all(selectedIds.map((id) => bookTypeService.restore(id)));

      setBookTypes((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã khôi phục ${selectedIds.length} thể loại.`
      );
      fetchBookTypes();
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Khôi phục thất bại."
      );
    }
  };

  const handleRestoreOne = async (id: string) => {
    try {
      await bookTypeService.restore(id);
      notification.showModal("success", "Thành công", "Đã khôi phục thể loại.");
      fetchBookTypes();
    } catch (err: any) {
      notification.showModal("error", "Lỗi", err.message);
    }
  };

  const handleRemoveFilter = (key: string) => {
    if (key === "search") setSearchValue("");
    if (key === "parent") setParentNameFilter("");
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setParentNameFilter("");
    setParentFilterInput("");
    setParentFilterOptions([]);
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (parentNameFilter)
      filters.push({
        key: "parent",
        label: `Thể loại cha: ${parentNameFilter}`,
      });
    return filters;
  }, [searchValue, parentNameFilter]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "name", label: "Tên thể loại", flex: 1 },
      {
        id: "parent",
        label: "Tên thể loại cha",
        flex: 1,
        renderCell: (params: any) => params.row.parent?.name || "",
      },
    ];

    // Action: Khôi phục
    if (can("book-types", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Khôi phục",
        renderCell: (params) => (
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
            onClick={() => navigate("/admin/book-types")}
            color="inherit"
          >
            Quay lại
          </Button>
          <Typography variant="h5" fontWeight="bold">
            Thùng rác Thể loại
          </Typography>
        </Box>

        <Box display="flex" gap={2}>
          {can("book-types", "update") && (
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
          rows={bookTypes}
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
            label="Tìm theo tên thể loại"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            loading={parentFilterLoading}
            options={parentFilterOptions}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            value={
              parentFilterOptions.find(
                (opt) => opt.name === parentNameFilter
              ) || null
            }
            inputValue={parentFilterInput}
            onInputChange={(_, newValue) => {
              setParentFilterInput(newValue ?? "");
            }}
            onChange={(_, newValue) => {
              if (newValue === null) {
                setParentNameFilter("");
              } else if (typeof newValue === "string") {
                setParentNameFilter(newValue);
              } else {
                setParentNameFilter(newValue?.name || "");
              }
            }}
            freeSolo
            filterOptions={(x) => x}
            noOptionsText={
              parentFilterLoading ? "Đang tải..." : "Không tìm thấy"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Thể loại cha"
                placeholder="Gõ để tìm kiếm..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {parentFilterLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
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
    </Box>
  );
};

export default BookTypeTrash;
