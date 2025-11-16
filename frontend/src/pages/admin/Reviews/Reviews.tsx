import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

import type { Review } from "../../../types/Review";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import ReviewAddModal from "./components/ReviewAddModal";
import { reviewService } from "../../../services/reviewService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil, Star } from "lucide-react";
import theme from "../../../themes/theme";

const Reviews: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Review | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** Lấy danh sách đánh giá */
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

  /** Mở modal thêm */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** Mở modal chỉnh sửa */
  const handleEdit = (row: Review) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** Xóa đánh giá */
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

  /** Cấu hình cột */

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
        id: "book",
        label: "Sách",
        flex: 1,
        renderCell: (params: any) => <span>{params.row.book?.title}</span>,
      },
      {
        id: "account",
        label: "Người đánh giá",
        flex: 1,
        renderCell: (params: any) => <span>{params.row.account?.name}</span>,
      },
      {
        id: "rating",
        label: "Đánh giá",
        align: "center" as const,
        renderCell: (params: any) => {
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
        renderCell: (params: any) => {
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
      {/* Tiêu đề + nút thêm */}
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
              sx={{ borderRadius: 2 }}
            >
              + Thêm đánh giá
            </Button>
          )}
          {can("reviews", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa đánh giá đã chọn
            </Button>
          )}
        </Box>
      </Box>

      {/* Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={reviews}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* Modal thêm/sửa */}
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
