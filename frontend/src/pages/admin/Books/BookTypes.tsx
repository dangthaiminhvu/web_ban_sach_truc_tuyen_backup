import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { ColumnDef } from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { BookType } from "../../../types/BookType";
import { bookTypeService } from "../../../services/bookTypeService";
import BookTypeAddModal from "./components/BookTypeAddModal/BookTypeAddModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const BookTypes: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [bookTypes, setBookTypes] = useState<BookType[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<BookType | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchBookTypes = async () => {
    setLoading(true);
    try {
      const res = await bookTypeService.getAll();
      if (res.success) setBookTypes(res.data);
    } catch (err) {
      console.error("Lỗi tải thể loại:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookTypes();
  }, []);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: BookType) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các thể loại sách đã chọn?"))
      return;
    try {
      for (const id of selectedIds) {
        await bookTypeService.delete(id);
      }
      setBookTypes((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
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
        renderCell: (params: any) => {
          return (
            params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1
          );
        },
      },
      { id: "name", label: "Tên thể loại", flex: 1 },
      {
        id: "parent",
        label: "Tên thể loại cha",
        flex: 1,
        renderCell: (params: any) => params.row.parent?.name || "",
      },
    ];

    if (can("book-types", "update")) {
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

  if (loading)
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ p: 2 }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách thể loại sách
        </Typography>

        <Box display="flex" gap={2}>
          {can("book-types", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm thể loại sách
            </Button>
          )}
          {can("book-types", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa thể loại sách đã chọn
            </Button>
          )}
        </Box>
      </Box>

      <CustomDataGrid
        isLoading={loading}
        rows={bookTypes}
        columns={columns}
        getRowId={(row) => row._id}
        onSelectionChange={(ids) => setSelectedIds(ids || [])}
      />

      <BookTypeAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBookTypes();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default BookTypes;
