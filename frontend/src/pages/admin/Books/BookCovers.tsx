import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { ColumnDef } from "../../../components/common/CustomDataGrid/CustomDataGrid";

import type { BookCover } from "../../../types/BookCover";
import { bookCoverService } from "../../../services/bookCoverService";
import BookCoverAddModal from "./components/BookCoverAddModal/BookCoverAddModal";

import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const BookCovers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [items, setItems] = useState<BookCover[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<BookCover | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await bookCoverService.getAll();
      if (res.success) setItems(res.data);
    } catch (err) {
      console.error("Lỗi tải loại bìa:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      for (const id of selectedIds) {
        await bookCoverService.delete(id);
      }
      setItems((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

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

  if (loading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ p: 2 }}>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="h5" fontWeight="bold">
          Danh sách loại bìa sách
        </Typography>

        <Box display="flex" gap={2}>
          {can("books", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm loại bìa
            </Button>
          )}

          {can("books", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa loại bìa đã chọn
            </Button>
          )}
        </Box>
      </Box>

      <CustomDataGrid
        isLoading={loading}
        rows={items}
        columns={columns}
        getRowId={(row) => row._id}
        onSelectionChange={(ids) => setSelectedIds(ids || [])}
      />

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

export default BookCovers;
