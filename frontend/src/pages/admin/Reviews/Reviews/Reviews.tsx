import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import type { Review } from "../../../../types/Review";
import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import ReviewAddModal from "../components/ReviewAddModal";
import { reviewService } from "../../../../services/reviewService";

const Reviews: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Review | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** 🔹 Lấy danh sách đánh giá */
  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewService.getAll(); // { success, data }
      if (res.success) {
        const mapped = res.data.map((r: any) => ({
          ...r,
          book: r.bookId
            ? { id: r.bookId._id, title: r.bookId.title }
            : undefined,
          account: r.accountId
            ? {
                id: r.accountId._id,
                name: `${r.accountId.firstName} ${r.accountId.lastName}`,
              }
            : undefined,
        }));
        setReviews(mapped);
      }
    } catch (err) {
      console.error("❌ Lỗi khi tải đánh giá:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  /** 🔹 Mở modal thêm */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Review) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa đánh giá */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đánh giá đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await reviewService.delete(id);
      }
      setReviews((prev) => prev.filter((r) => !selectedIds.includes(r._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns = [
    {
      id: "book",
      label: "Sách",
      flex: 1,
      renderCell: (params: any) => <span>{params.row.book?.title || "-"}</span>,
    },
    {
      id: "account",
      label: "Người đánh giá",
      flex: 1,
      renderCell: (params: any) => (
        <span>{params.row.account?.name || "-"}</span>
      ),
    },
    {
      id: "rating",
      label: "Đánh giá (★)",
      align: "center" as const,
      renderCell: (params: any) => (
        <span style={{ color: "#ff9800" }}>
          {"★".repeat(params.row.rating)}
        </span>
      ),
    },
    {
      id: "comment",
      label: "Bình luận",
      flex: 2,
      renderCell: (params: any) => <span>{params.row.comment || "-"}</span>,
    },
    {
      id: "createdAt",
      label: "Ngày tạo",
      flex: 1,
      renderCell: (params: any) => {
        const date = new Date(params.row.createdAt);
        return date.toLocaleString("vi-VN");
      },
    },
    {
      id: "actions",
      label: "Hành động",
      renderCell: (params: any) => (
        <Edit
          style={{ cursor: "pointer", marginRight: 8 }}
          onClick={() => handleEdit(params.row)}
        />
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
          Danh sách đánh giá
        </Typography>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm đánh giá
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa đã chọn
            </Button>
          </Box>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={reviews}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
          onSelectionChange={setSelectedIds}
        />
      )}

      {/* 🔹 Modal thêm/sửa */}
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

export default Reviews;
