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
import type { Review } from "../../../types/Review";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import ReviewAddModal from "./components/ReviewAddModal/ReviewAddModal";
import { reviewService } from "../../../services/reviewService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Filter, Pencil, Plus, Star, Trash2, X } from "lucide-react";
import theme from "../../../themes/theme";
import { bookService } from "../../../services/bookService";
import { accountService } from "../../../services/accountService";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminReviews: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Review | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [bookOptions, setBookOptions] = useState<
    { _id: string; title: string }[]
  >([]);
  const [accountOptions, setAccountOptions] = useState<
    { _id: string; name: string }[]
  >([]);
  const [bookFilterSearch, setBookFilterSearch] = useState("");
  const [accountFilterSearch, setAccountFilterSearch] = useState("");
  const [bookFilterLoading, setBookFilterLoading] = useState(false);
  const [accountFilterLoading, setAccountFilterLoading] = useState(false);

  const [searchValue, setSearchValue] = useState("");
  const [commentFilter, setCommentFilter] = useState("");
  const [bookTitleFilter, setBookTitleFilter] = useState("");
  const [accountNameFilter, setAccountNameFilter] = useState("");
  const [minRating, setMinRating] = useState<number | "">("");
  const [maxRating, setMaxRating] = useState<number | "">("");
  const [minCreatedAt, setMinCreatedAt] = useState("");
  const [maxCreatedAt, setMaxCreatedAt] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedComment = useDebounce(commentFilter, 400);
  const debouncedBookTitle = useDebounce(bookTitleFilter, 400);
  const debouncedAccountName = useDebounce(accountNameFilter, 400);
  const debouncedMinRating = useDebounce(minRating, 400);
  const debouncedMaxRating = useDebounce(maxRating, 400);
  const debouncedBookFilterSearch = useDebounce(bookFilterSearch, 400);
  const debouncedAccountFilterSearch = useDebounce(accountFilterSearch, 400);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        comment: debouncedComment || undefined,
        bookTitle: debouncedBookTitle || undefined,
        accountName: debouncedAccountName || undefined,
        minRating:
          debouncedMinRating === "" ? undefined : Number(debouncedMinRating),
        maxRating:
          debouncedMaxRating === "" ? undefined : Number(debouncedMaxRating),
        minCreatedAt: minCreatedAt || undefined,
        maxCreatedAt: maxCreatedAt || undefined,
      });

      if (res.success) {
        setReviews(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err) {
      console.error("Lỗi khi tải đánh giá:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedComment,
    debouncedBookTitle,
    debouncedAccountName,
    debouncedMinRating,
    debouncedMaxRating,
    minCreatedAt,
    maxCreatedAt,
    pageSize,
  ]);

  useEffect(() => {
    fetchReviews();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedComment,
    debouncedBookTitle,
    debouncedAccountName,
    debouncedMinRating,
    debouncedMaxRating,
    minCreatedAt,
    maxCreatedAt,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Review) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đánh giá đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => reviewService.delete(id)));
      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa ${selectedIds.length} đánh giá.`
      );
      setSelectedIds([]);
      fetchReviews();
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message || err.message || "Không thể xóa đánh giá.";

      notification.showModal("error", "Lỗi!", errorMessage);
    }
  };

  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "comment":
        setCommentFilter("");
        break;
      case "book":
        setBookTitleFilter("");
        break;
      case "account":
        setAccountNameFilter("");
        break;
      case "rating":
        setMinRating("");
        setMaxRating("");
        break;
      case "date":
        setMinCreatedAt("");
        setMaxCreatedAt("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setCommentFilter("");
    setBookTitleFilter("");
    setAccountNameFilter("");
    setMinRating("");
    setMaxRating("");
    setMinCreatedAt("");
    setMaxCreatedAt("");
    setBookFilterSearch("");
    setAccountFilterSearch("");
    setBookOptions([]);
    setAccountOptions([]);
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (commentFilter)
      filters.push({ key: "comment", label: `Bình luận: ${commentFilter}` });
    if (bookTitleFilter)
      filters.push({ key: "book", label: `Sách: ${bookTitleFilter}` });
    if (accountNameFilter)
      filters.push({
        key: "account",
        label: `Người đánh giá: ${accountNameFilter}`,
      });
    if (minRating || maxRating) {
      filters.push({
        key: "rating",
        label: `Sao: Từ ${minRating || "..."} đến ${maxRating || "..."}`,
      });
    }
    if (minCreatedAt || maxCreatedAt) {
      filters.push({
        key: "date",
        label: `Ngày: ${minCreatedAt || "..."} → ${maxCreatedAt || "..."}`,
      });
    }
    return filters;
  }, [
    searchValue,
    commentFilter,
    bookTitleFilter,
    accountNameFilter,
    minRating,
    maxRating,
    minCreatedAt,
    maxCreatedAt,
  ]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params) => {
          return (
            params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1
          );
        },
      },
      {
        id: "book",
        label: "Sách",
        flex: 1,
        renderCell: (params) => params.row.book?.title,
      },
      {
        id: "account",
        label: "Người đánh giá",
        flex: 1,
        renderCell: (params) => {
          const a = params.row.account || "-";
          return `${a.username} (${a.firstName} ${a.lastName})`;
        },
      },
      {
        id: "rating",
        label: "Đánh giá",
        align: "center" as const,
        renderCell: (params) => {
          const rating = params.row.rating || 0;
          return (
            <span style={{ display: "flex", justifyContent: "center", gap: 2 }}>
              {Array.from({ length: rating }).map((_, idx) => (
                <Star key={idx} size={18} color="#ff9800" />
              ))}
            </span>
          );
        },
      },
      {
        id: "comment",
        label: "Bình luận",
        flex: 2,
      },
      {
        id: "createdAt",
        label: "Ngày tạo",
        flex: 1,
        renderCell: (params) => {
          const date = new Date(params.row.createdAt);
          return date.toLocaleString("vi-VN");
        },
      },
    ];

    if (can("reviews", "update")) {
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

  useEffect(() => {
    if (!filterDrawerOpen) return;

    const fetchBooks = async () => {
      setBookFilterLoading(true);
      try {
        const res = await bookService.get(0, 20, {
          search: debouncedBookFilterSearch || undefined,
        });
        setBookOptions(
          res.data.map((b: any) => ({ _id: b._id, title: b.title }))
        );
      } catch (err) {
        setBookOptions([]);
      } finally {
        setBookFilterLoading(false);
      }
    };

    fetchBooks();
  }, [filterDrawerOpen, debouncedBookFilterSearch]);

  useEffect(() => {
    if (!filterDrawerOpen) return;

    const fetchAccounts = async () => {
      setAccountFilterLoading(true);
      try {
        const res = await accountService.get(0, 20, {
          search: debouncedAccountFilterSearch || undefined,
        });
        setAccountOptions(
          res.data.map((a: any) => ({
            _id: a._id,
            name: `${a.username}`,
          }))
        );
      } catch (err) {
        setAccountOptions([]);
      } finally {
        setAccountFilterLoading(false);
      }
    };

    fetchAccounts();
  }, [filterDrawerOpen, debouncedAccountFilterSearch]);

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
          Danh sách đánh giá
        </Typography>
        <Box display="flex" gap={2}>
          {can("reviews", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm đánh giá
            </Button>
          )}
          {can("reviews", "delete") && (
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
          {can("reviews", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/books/reviews/trash")}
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
          rows={reviews}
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
        <Box sx={{ width: 400, p: 3 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc đánh giá
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>
          <TextField
            label="Tìm kiếm tổng quát"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Nội dung bình luận"
            value={commentFilter}
            onChange={(e) => setCommentFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={bookOptions}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.title
            }
            value={bookOptions.find((b) => b.title === bookTitleFilter) || null}
            onChange={(_, newValue) => {
              setBookTitleFilter(
                typeof newValue === "string" ? newValue : newValue?.title || ""
              );
            }}
            onInputChange={(_, newInputValue) =>
              setBookFilterSearch(newInputValue)
            }
            loading={bookFilterLoading}
            freeSolo
            filterOptions={(x) => x}
            renderInput={(params) => (
              <TextField
                {...params}
                sx={{ mb: 2 }}
                label="Tên sách"
                placeholder="Gõ để tìm sách..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {bookFilterLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <Autocomplete
            size="small"
            options={accountOptions}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            value={
              accountOptions.find((a) => a.name === accountNameFilter) || null
            }
            onChange={(_, newValue) => {
              setAccountNameFilter(
                typeof newValue === "string" ? newValue : newValue?.name || ""
              );
            }}
            onInputChange={(_, newInputValue) =>
              setAccountFilterSearch(newInputValue)
            }
            loading={accountFilterLoading}
            freeSolo
            filterOptions={(x) => x}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Người đánh giá"
                placeholder="Gõ để tìm người dùng..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {accountFilterLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <Typography
            variant="subtitle2"
            fontWeight="600"
            sx={{ mt: 2, mb: 2 }}
          >
            Số sao đánh giá
          </Typography>
          <Box display="flex" gap={2} alignItems="center">
            <TextField
              label="Từ"
              type="number"
              size="small"
              value={minRating}
              onChange={(e) => {
                const val = e.target.value;
                setMinRating(
                  val === "" ? "" : Math.max(1, Math.min(5, Number(val)))
                );
              }}
              inputProps={{ min: 1, max: 5 }}
              sx={{ width: 100 }}
            />
            <Box sx={{ color: "text.secondary", fontWeight: 500 }}>→</Box>
            <TextField
              label="Đến"
              type="number"
              size="small"
              value={maxRating}
              onChange={(e) => {
                const val = e.target.value;
                setMaxRating(
                  val === "" ? "" : Math.max(1, Math.min(5, Number(val)))
                );
              }}
              inputProps={{ min: 1, max: 5 }}
              sx={{ width: 100 }}
            />
            <Box sx={{ ml: 1, display: "flex", gap: 0.5 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={20}
                  fill={
                    minRating &&
                    maxRating &&
                    star >= minRating &&
                    star <= maxRating
                      ? "#ff9800"
                      : "none"
                  }
                  color="#ff9800"
                  style={{
                    opacity:
                      minRating || maxRating
                        ? star >= (minRating || 0) && star <= (maxRating || 5)
                          ? 1
                          : 0.3
                        : 0.3,
                  }}
                />
              ))}
            </Box>
          </Box>

          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mt: 2, mb: 2 }}
          >
            Ngày tạo
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="date"
              label="Từ"
              value={minCreatedAt}
              onChange={(e) => setMinCreatedAt(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="date"
              label="Đến"
              value={maxCreatedAt}
              onChange={(e) => setMaxCreatedAt(e.target.value)}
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
      <ReviewAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchReviews();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminReviews;
