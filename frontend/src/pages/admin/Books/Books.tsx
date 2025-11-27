import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import type { Book } from "../../../types/Book";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import BookAddModal from "./components/BookAddModal/BookAddModal";
import { bookService } from "../../../services/bookService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const Books: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Book | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  /** Lấy danh sách sách */
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await bookService.getPaginated(page, pageSize);
      if (res.success) {
        const mappedBooks: Book[] = res.data.map((b: any) => ({
          ...b,
          bookType: b.bookTypeId
            ? { id: b.bookTypeId._id, name: b.bookTypeId.name }
            : undefined,
          publisher: b.publisherId
            ? { id: b.publisherId._id, name: b.publisherId.name }
            : undefined,
          author: b.authorId
            ? {
                id: b.authorId._id,
                name: `${b.authorId.firstName} ${b.authorId.lastName}`,
              }
            : undefined,
        }));
        setBooks(mappedBooks);
        setTotalCount(res.totalCount);
      } else {
        console.warn("Không tải được sách:", res.data);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách sách:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [page, pageSize]);

  /** Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** Mở modal chỉnh sửa */
  const handleEdit = (row: Book) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(0); // reset về trang đầu khi đổi pageSize
  };

  /** Xóa sách */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các sách đã chọn?")) return;
    try {
      for (const id of selectedIds) {
        await bookService.delete(id);
      }
      setBooks((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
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
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "title", label: "Tiêu đề", flex: 1 },
      { id: "language", label: "Ngôn ngữ", flex: 1 },
      {
        id: "author",
        label: "Tác giả",
        flex: 1,
        renderCell: (params: any) => params.row.author?.name,
      },
      { id: "translator", label: "Dịch giả", flex: 1 },
      {
        id: "publisher",
        label: "NXB",
        flex: 1,
        renderCell: (params: any) => params.row.publisher?.name,
      },
      {
        id: "bookType",
        label: "Thể loại",
        flex: 1,
        renderCell: (params: any) => params.row.bookType?.name,
      },
      { id: "size", label: "Kích thước (cm x cm)", flex: 1 },
      { id: "pageNumber", label: "Số trang", flex: 1, align: "right" as const },
      {
        id: "weight",
        label: "Trọng lượng (g)",
        flex: 1,
        align: "right" as const,
      },
      { id: "bookCover", label: "Loại bìa", flex: 1 },
      {
        id: "coverImageUrl",
        label: "Ảnh bìa",
        renderCell: (params: any) =>
          params.row.coverImageUrl ? (
            <img
              src={params.row.coverImageUrl}
              alt={params.row.title}
              style={{ width: 50, height: 70, objectFit: "cover" }}
            />
          ) : null,
        sortable: false,
        filterable: false,
      },
      {
        id: "reviewImageUrls",
        label: "Ảnh review",
        renderCell: (params: any) =>
          params.row.reviewImageUrls?.length ? (
            <span>{params.row.reviewImageUrls.length} ảnh</span>
          ) : (
            "-"
          ),
        sortable: false,
      },
      { id: "description", label: "Mô tả", flex: 2 },
      { id: "tag", label: "Tag", flex: 1 },
      {
        id: "averageRating",
        label: "Đánh giá TB",
        flex: 1,
        align: "right" as const,
      },
      {
        id: "price",
        label: "Giá hiện tại (VNĐ)",
        flex: 1,
        align: "right" as const,
        renderCell: (params: any) => params.row.price.toLocaleString(),
      },
      {
        id: "oldPrice",
        label: "Giá gốc (VNĐ)",
        flex: 1,
        align: "right" as const,
        renderCell: (params: any) => params.row.oldPrice?.toLocaleString(),
      },
      {
        id: "discount",
        label: "% Giảm giá",
        flex: 1,
        align: "right" as const,
        renderCell: (params: any) =>
          params.row.discount ? `${params.row.discount}%` : "-",
      },
      { id: "quantity", label: "Số lượng", flex: 1, align: "right" as const },
    ];

    if (can("books", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params: any) => (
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
      {/* Tiêu đề + nút thêm */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách sách
        </Typography>

        <Box display="flex" gap={2}>
          {/* Nút thêm sách */}
          {can("books", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm sách
            </Button>
          )}

          {/* Nút xóa sách */}
          {can("books", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa sách đã chọn
            </Button>
          )}
        </Box>
      </Box>

      {/* Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={books}
          columns={columns}
          isLoading={loading}
          getRowId={(row) => row._id}
          onSelectionChange={setSelectedIds}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Modal thêm/sửa sách */}
      <BookAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBooks();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default Books;
