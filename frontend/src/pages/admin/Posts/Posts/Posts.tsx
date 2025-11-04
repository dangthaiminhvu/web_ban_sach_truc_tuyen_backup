import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import type { Post } from "../../../../types/Post";
import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import { postService } from "../../../../services/postService";
import { useNavigate } from "react-router-dom";

const Posts: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";
  const navigate = useNavigate();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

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

  /** 🔹 Xóa bài viết */
  const handleDelete = async (row: Post) => {
    if (!window.confirm("Bạn có chắc muốn xóa bài viết này?")) return;
    try {
      await postService.delete(row._id);
      setPosts((prev) => prev.filter((p) => p._id !== row._id));
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại");
    }
  };

  /** 🔹 Cấu hình cột hiển thị */
  const columns = [
    { id: "title", label: "Tiêu đề", flex: 1 },
    {
      id: "author",
      label: "Tác giả",
      flex: 1,
      renderCell: (params: any) =>
        params.row.authorId?.firstName + " " + params.row.authorId?.lastName ||
        "(Không rõ)",
    },
    {
      id: "createdAt",
      label: "Ngày tạo",
      flex: 1,
      renderCell: (params: any) =>
        new Date(params.row.createdAt).toLocaleDateString("vi-VN"),
    },
    {
      id: "status",
      label: "Trạng thái",
      flex: 1,
      renderCell: (params: any) => (
        <span
          style={{
            color:
              params.row.status === "PUBLISHED"
                ? "green"
                : params.row.status === "DRAFT"
                ? "orange"
                : "gray",
            fontWeight: 500,
          }}
        >
          {params.row.status === "PUBLISHED"
            ? "Đã xuất bản"
            : params.row.status === "DRAFT"
            ? "Bản nháp"
            : "Khác"}
        </span>
      ),
    },
    {
      id: "actions",
      label: "Hành động",
      renderCell: (params: any) => (
        <>
          <Edit
            style={{ cursor: "pointer", marginRight: 8 }}
            onClick={() => handleEdit(params.row)}
          />
          <Delete
            style={{ cursor: "pointer", color: "red" }}
            onClick={() => handleDelete(params.row)}
          />
        </>
      ),
    },
  ];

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

        {["ADMIN", "EDITOR"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="success"
            onClick={handleAdd}
            sx={{ borderRadius: 2 }}
          >
            + Thêm bài viết
          </Button>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={posts}
          columns={columns}
          role={
            ["ADMIN", "EDITOR"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
        />
      )}
    </Box>
  );
};

export default Posts;
