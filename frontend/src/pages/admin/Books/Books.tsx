import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import type { Book } from "../../../types/Book";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import BookAddModal from "./components/BookAddModal/BookAddModal";
import { bookService } from "../../../services/bookService";

const Books: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Book | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** 🔹 Lấy danh sách sách */
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await bookService.getAll(); // trả về { success, data, message? }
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
      } else {
        console.warn("Không tải được sách:", res.message);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách sách:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Book) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa sách */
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

  /** 🔹 Cấu hình cột */
  const columns = [
    { id: "title", label: "Tiêu đề", flex: 1 },
    {
      id: "author",
      label: "Tác giả",
      flex: 1,
      renderCell: (params: any) => (
        <span>{params.row.author?.name || "-"}</span>
      ),
    },
    {
      id: "publisher",
      label: "NXB",
      flex: 1,
      renderCell: (params: any) => (
        <span>{params.row.publisher?.name || "-"}</span>
      ),
    },
    {
      id: "bookType",
      label: "Thể loại",
      flex: 1,
      renderCell: (params: any) => (
        <span>{params.row.bookType?.name || "-"}</span>
      ),
    },
    {
      id: "price",
      label: "Giá (VNĐ)",
      align: "right" as const,
      renderCell: (params: any) => (
        <span>{params.row.price.toLocaleString()}</span>
      ),
    },
    { id: "quantity", label: "Số lượng" },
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
          Danh sách sách
        </Typography>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm sách
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa sách đã chọn
            </Button>
          </Box>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={books}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
          onSelectionChange={setSelectedIds}
        />
      )}

      {/* 🔹 Modal thêm/sửa sách */}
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
