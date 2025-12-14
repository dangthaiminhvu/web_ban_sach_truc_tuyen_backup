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

import type { Post } from "../../../types/Post";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { postService } from "../../../services/postService";
import { accountService } from "../../../services/accountService";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../hooks/useDebounce";

const AdminPosts: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [searchValue, setSearchValue] = useState("");
  const [titleFilter, setTitleFilter] = useState("");
  const [slugFilter, setSlugFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [minCreatedAt, setMinCreatedAt] = useState("");
  const [maxCreatedAt, setMaxCreatedAt] = useState("");
  const [minUpdatedAt, setMinUpdatedAt] = useState("");
  const [maxUpdatedAt, setMaxUpdatedAt] = useState("");

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedTitle = useDebounce(titleFilter, 400);
  const debouncedSlug = useDebounce(slugFilter, 400);
  const debouncedAuthor = useDebounce(authorFilter, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [authorOptions, setAuthorOptions] = useState<string[]>([]);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  useEffect(() => {
    if (!filterDrawerOpen) return;

    const loadAuthors = async () => {
      try {
        const res = await accountService.getListForFilter();
        setAuthorOptions(res.map((a) => a.name));
      } catch (err: any) {
        console.error("Lỗi load danh sách tác giả:", err);

        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Không thể tải danh sách tác giả."
        );
      }
    };

    loadAuthors();
  }, [filterDrawerOpen]);

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedTitle,
    debouncedSlug,
    debouncedAuthor,
    statusFilter,
    minCreatedAt,
    maxCreatedAt,
    minUpdatedAt,
    maxUpdatedAt,
    typeFilter,
    pageSize,
  ]);

  // Fetch dữ liệu
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await postService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        title: debouncedTitle || undefined,
        slug: debouncedSlug || undefined,
        authorName: debouncedAuthor || undefined,
        status: statusFilter || undefined,
        type: typeFilter || undefined,
        minCreatedAt: minCreatedAt || undefined,
        maxCreatedAt: maxCreatedAt || undefined,
        minUpdatedAt: minUpdatedAt || undefined,
        maxUpdatedAt: maxUpdatedAt || undefined,
      });

      if (res.success) {
        setPosts(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải bài viết:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể tải danh sách tác giả."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedTitle,
    debouncedSlug,
    debouncedAuthor,
    typeFilter,
    statusFilter,
    minCreatedAt,
    maxCreatedAt,
    minUpdatedAt,
    maxUpdatedAt,
  ]);

  const handleAdd = () => navigate("/admin/posts/new");
  const handleEdit = (row: Post) => navigate(`/admin/posts/${row._id}`);

  const handleDeleteSelected = async () => {
    if (
      selectedIds.length === 0 ||
      !window.confirm("Xóa các bài viết đã chọn?")
    )
      return;

    try {
      for (const id of selectedIds) {
        await postService.delete(id);
      }

      setPosts((prev) => prev.filter((p) => !selectedIds.includes(p._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        "Xóa các bài viết đã chọn thành công."
      );
    } catch (err: any) {
      console.error("Lỗi xóa bài viết:", err);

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
      case "title":
        setTitleFilter("");
        break;
      case "slug":
        setSlugFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
      case "author":
        setAuthorFilter("");
        break;
      case "type":
        setTypeFilter("");
        break;
      case "createdAt":
        setMinCreatedAt("");
        setMaxCreatedAt("");
        break;
      case "updatedAt":
        setMinUpdatedAt("");
        setMaxUpdatedAt("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setTitleFilter("");
    setSlugFilter("");
    setStatusFilter("");
    setAuthorFilter("");
    setMinCreatedAt("");
    setMaxCreatedAt("");
    setMinUpdatedAt("");
    setMaxUpdatedAt("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (titleFilter)
      filters.push({ key: "title", label: `Tiêu đề: ${titleFilter}` });
    if (slugFilter) filters.push({ key: "slug", label: `Slug: ${slugFilter}` });
    if (typeFilter) filters.push({ key: "type", label: `Loại: ${typeFilter}` });
    if (statusFilter) {
      const label =
        statusFilter === "PUBLISHED"
          ? "Đã xuất bản"
          : statusFilter === "DRAFT"
          ? "Bản nháp"
          : "Lưu trữ";
      filters.push({ key: "status", label: `Trạng thái: ${label}` });
    }
    if (authorFilter)
      filters.push({ key: "author", label: `Tác giả: ${authorFilter}` });
    if (minCreatedAt || maxCreatedAt)
      filters.push({
        key: "createdAt",
        label: `Tạo: ${minCreatedAt || "..."} → ${maxCreatedAt || "..."}`,
      });
    if (minUpdatedAt || maxUpdatedAt)
      filters.push({
        key: "updatedAt",
        label: `Cập nhật: ${minUpdatedAt || "..."} → ${maxUpdatedAt || "..."}`,
      });
    return filters;
  }, [
    searchValue,
    titleFilter,
    slugFilter,
    statusFilter,
    authorFilter,
    minCreatedAt,
    maxCreatedAt,
    minUpdatedAt,
    maxUpdatedAt,
  ]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      { id: "title", label: "Tiêu đề", flex: 1 },
      { id: "slug", label: "Slug", flex: 1 },
      {
        id: "author",
        label: "Tác giả",
        flex: 1,
        renderCell: (p) => p.row.author?.username,
      },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (p) => {
          const status = p.row.status;
          const label =
            status === "PUBLISHED"
              ? "Đã xuất bản"
              : status === "DRAFT"
              ? "Bản nháp"
              : "Lưu trữ";
          const color =
            status === "PUBLISHED"
              ? "success"
              : status === "DRAFT"
              ? "warning"
              : "default";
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
        id: "type",
        label: "Loại bài viết",
        flex: 1,
        renderCell: (p) => {
          const typeMap: Record<string, string> = {
            "BOOK REVIEWS": "BÌNH PHẨM SÁCH",
            "NEW BOOKS": "SÁCH MỚI",
            RECRUITMENTS: "TUYỂN DỤNG",
            CONTESTS: "CUỘC THI",
            EVENTS: "SỰ KIỆN",
            PROMOTIONS: "KHUYẾN MÃI",
            READERS: "GÓC BẠN ĐỌC",
            AUTHORS: "GÓC TÁC GIẢ",
            "INTERNAL ACTIVITIES": "HOẠT ĐỘNG NỘI BỘ",
            "OTHER ACTIVITIES": "HOẠT ĐỘNG KHÁC",
          };

          const typeLabel = typeMap[p.row.type] || "-";

          return (
            <Chip
              label={typeLabel}
              color="info"
              size="small"
              sx={{ minWidth: 120 }}
            />
          );
        },
      },
      {
        id: "createdAt",
        label: "Ngày tạo",
        renderCell: (p) =>
          new Date(p.row.createdAt).toLocaleDateString("vi-VN"),
      },
      {
        id: "updatedAt",
        label: "Ngày cập nhật",
        renderCell: (p) =>
          new Date(p.row.updatedAt).toLocaleDateString("vi-VN"),
      },
      {
        id: "thumbnailUrl",
        label: "Ảnh",
        renderCell: (p) =>
          p.row.thumbnailUrl ? (
            <img
              src={p.row.thumbnailUrl}
              alt=""
              style={{ height: 60, borderRadius: 4 }}
            />
          ) : (
            "-"
          ),
      },
    ];

    if (can("posts", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (p) => (
          <Pencil
            onClick={() => handleEdit(p.row)}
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
          Danh sách bài viết
        </Typography>
        <Box display="flex" gap={2}>
          {can("posts", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm bài viết
            </Button>
          )}
          {can("posts", "delete") && (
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
          {can("posts", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/posts/trash")}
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
          rows={posts}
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
              Bộ lọc bài viết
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
            label="Tiêu đề chính xác"
            value={titleFilter}
            onChange={(e) => setTitleFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Slug"
            value={slugFilter}
            onChange={(e) => setSlugFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={["PUBLISHED", "DRAFT", "ARCHIVED"]}
            getOptionLabel={(o) =>
              o === "PUBLISHED"
                ? "Đã xuất bản"
                : o === "DRAFT"
                ? "Bản nháp"
                : "Lưu trữ"
            }
            value={statusFilter || null}
            onChange={(_, v) => setStatusFilter(v || "")}
            renderInput={(p) => <TextField {...p} label="Trạng thái" />}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            freeSolo // Cho phép nhập tự do
            options={authorOptions}
            value={authorFilter}
            // 1. Xử lý khi CHỌN từ danh sách
            onChange={(_, v) => setAuthorFilter(v || "")}
            // 2. Xử lý khi GÕ chữ (để debounce hoạt động)
            onInputChange={(_, newInputValue) => setAuthorFilter(newInputValue)}
            renderInput={(p) => <TextField {...p} label="Tác giả (username)" />}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={[
              "BOOK REVIEWS",
              "NEW BOOKS",
              "RECRUITMENTS",
              "CONTESTS",
              "EVENTS",
              "PROMOTIONS",
              "READERS",
              "AUTHORS",
              "INTERNAL ACTIVITIES",
              "OTHER ACTIVITIES",
            ]}
            value={typeFilter || null}
            onChange={(_, v) => setTypeFilter(v || "")}
            getOptionLabel={(option) =>
              option === "BOOK REVIEWS"
                ? "BÌNH PHẨM SÁCH"
                : option === "NEW BOOKS"
                ? "SÁCH MỚI"
                : option === "RECRUITMENTS"
                ? "TUYỂN DỤNG"
                : option === "CONTESTS"
                ? "CUỘC THI"
                : option === "EVENTS"
                ? "SỰ KIỆN"
                : option === "PROMOTIONS"
                ? "KHUYẾN MÃI"
                : option === "READERS"
                ? "GÓC BẠN ĐỌC"
                : option === "AUTHORS"
                ? "GÓC TÁC GIẢ"
                : option === "INTERNAL ACTIVITIES"
                ? "HOẠT ĐỘNG NỘI BỘ"
                : "HOẠT ĐỘNG KHÁC"
            }
            renderInput={(p) => <TextField {...p} label="Loại bài viết" />}
            sx={{ mb: 2 }}
          />

          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mt: 2, mb: 1 }}
          >
            Ngày tạo
          </Typography>
          <Box display="flex" gap={1} mb={2}>
            <TextField
              type="date"
              label="Từ"
              size="small"
              value={minCreatedAt}
              onChange={(e) => setMinCreatedAt(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              type="date"
              label="Đến"
              size="small"
              value={maxCreatedAt}
              onChange={(e) => setMaxCreatedAt(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
          </Box>

          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mt: 2, mb: 1 }}
          >
            Ngày cập nhật
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="date"
              label="Từ"
              size="small"
              value={minUpdatedAt}
              onChange={(e) => setMinUpdatedAt(e.target.value)}
              sx={{ flex: 1 }}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              type="date"
              label="Đến"
              size="small"
              value={maxUpdatedAt}
              onChange={(e) => setMaxUpdatedAt(e.target.value)}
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

export default AdminPosts;
