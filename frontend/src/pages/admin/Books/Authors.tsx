import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import AuthorAddModal from "./components/AuthorAddModal/AuthorAddModal";
import type { Author } from "../../../types/Author";
import { authorService } from "../../../services/authorService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const Authors: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Author | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchAuthors = async () => {
    setLoading(true);
    try {
      const res = await authorService.getAll();
      setAuthors(res.data);
    } catch (err) {
      console.error("Lỗi tải tác giả:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Author) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các tác giả đã chọn?")) return;
    try {
      for (const id of selectedIds) {
        await authorService.delete(id);
      }
      setAuthors((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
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
      {
        id: "fullName",
        label: "Tên tác giả",
        flex: 1,
        renderCell: (params) => (
          <span>
            {`${params.row.firstName || ""} ${
              params.row.lastName || ""
            }`.trim()}
          </span>
        ),
      },
      {
        id: "email",
        label: "Email",
        flex: 1,
        renderCell: (params) => <span>{params.row.email}</span>,
      },
      {
        id: "address",
        label: "Địa chỉ",
        flex: 1,
        renderCell: (params) => <span>{params.row.address}</span>,
      },
      {
        id: "birthYear",
        label: "Năm sinh",
        flex: 1,
        renderCell: (params) =>
          params.row.dateOfBirth ? (
            <span>{new Date(params.row.dateOfBirth).getFullYear()}</span>
          ) : (
            <span>-</span>
          ),
      },
      {
        id: "gender",
        label: "Giới tính",
        renderCell: (params: any) => {
          const genderMap: Record<
            string,
            { label: string; color: "primary" | "info" | "default" }
          > = {
            MALE: { label: "NAM", color: "primary" },
            FEMALE: { label: "NỮ", color: "info" },
            OTHER: { label: "KHÁC", color: "default" },
          };
          const g = params.row.gender;
          if (!g) return null;
          return (
            <Chip
              label={genderMap[g].label}
              color={genderMap[g].color}
              size="small"
              variant="outlined"
              sx={{ minWidth: 80 }}
            />
          );
        },
      },
    ];

    if (can("authors", "update")) {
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
          Danh sách tác giả
        </Typography>

        <Box display="flex" gap={2}>
          {can("authors", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm tác giả
            </Button>
          )}
          {can("authors", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa tác giả đã chọn
            </Button>
          )}
        </Box>
      </Box>

      <CustomDataGrid
        isLoading={loading}
        rows={authors}
        columns={columns}
        getRowId={(row) => row._id}
        onSelectionChange={(ids) => setSelectedIds(ids || [])}
      />

      <AuthorAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchAuthors();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default Authors;
