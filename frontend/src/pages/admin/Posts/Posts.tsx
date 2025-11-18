import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";

import type { Post } from "../../../types/Post";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { postService } from "../../../services/postService";
import { useNavigate } from "react-router-dom";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const Posts: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** 🔹 Lấy danh sách bài viết */
  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await postService.getAll(); // { success, data, message? }
      if (res.success) {
        setPosts(res.data);
      } else {
        console.warn("Không tải được danh sách bài viết:", res.message);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách bài viết:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Thêm mới
  const handleAdd = () => {
    navigate("/admin/posts/new");
  };

  // Chỉnh sửa
  const handleEdit = (row: Post) => {
    navigate(`/admin/posts/${row._id}`);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các bài viết đã chọn?")) return;
    try {
      for (const id of selectedIds) {
        await postService.delete(id);
      }
      setPosts((prev) => prev.filter((p) => !selectedIds.includes(p._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột hiển thị */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "title", label: "Tiêu đề", flex: 1 },
      { id: "slug", label: "Slug", flex: 1 },
      { id: "content", label: "Nội dung", flex: 2 },
      {
        id: "thumbnailUrl",
        label: "Thumbnail",
        flex: 1,
        renderCell: (params: any) =>
          params.row.thumbnailUrl ? (
            <img
              src={params.row.thumbnailUrl}
              alt="thumbnail"
              style={{ maxHeight: 60 }}
            />
          ) : null,
      },
      {
        id: "author",
        label: "Tác giả",
        flex: 1,
        renderCell: (params: any) => {
          const author = params.row.authorId;
          return author?.firstName && author?.lastName
            ? `${author.firstName} ${author.lastName}`
            : "-";
        },
      },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => {
          let color: "success" | "warning" | "default" = "default";
          let label = "Khác";

          switch (params.row.status) {
            case "PUBLISHED":
              color = "success";
              label = "Đã xuất bản";
              break;
            case "DRAFT":
              color = "warning";
              label = "Bản nháp";
              break;
            case "ARCHIVED":
              color = "default";
              label = "Lưu trữ";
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
        id: "createdAt",
        label: "Ngày tạo",
        flex: 1,
        renderCell: (params: any) =>
          new Date(params.row.createdAt).toLocaleDateString("vi-VN"),
      },
      {
        id: "updatedAt",
        label: "Ngày cập nhật",
        flex: 1,
        renderCell: (params: any) =>
          new Date(params.row.updatedAt).toLocaleDateString("vi-VN"),
      },
    ];

    if (can("posts", "update")) {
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
      {/* 🔹 Tiêu đề + nút thêm */}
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
              sx={{ borderRadius: 2 }}
            >
              + Thêm bài viết
            </Button>
          )}
          {can("posts", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa bài viết đã chọn
            </Button>
          )}
        </Box>
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={posts}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}
    </Box>
  );
};

export default Posts;
