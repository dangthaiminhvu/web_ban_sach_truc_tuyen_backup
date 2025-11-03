import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import AuthorAddModal from "./components/AuthorAddModal/AuthorAddModal";
import type { Author } from "../../../types/Author";
import { authorService } from "../../../services/authorService";

const Authors: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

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

  const columns: ColumnDef[] = [
    {
      id: "fullName",
      label: "Tên tác giả",
      flex: 1,
      renderCell: (params) => (
        <span>
          {`${params.row.firstName || ""} ${params.row.lastName || ""}`.trim()}
        </span>
      ),
    },
    {
      id: "email",
      label: "Email",
      flex: 1,
      renderCell: (params) => <span>{params.row.email || "-"}</span>,
    },
    {
      id: "address",
      label: "Địa chỉ",
      flex: 1,
      renderCell: (params) => <span>{params.row.address || "-"}</span>,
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
      flex: 1,
      renderCell: (params) => <span>{params.row.gender || "-"}</span>,
    },
    {
      id: "actions",
      label: "Hành động",
      renderCell: (params) => (
        <Edit
          onClick={() => handleEdit(params.row)}
          style={{ cursor: "pointer", marginRight: 8 }}
        />
      ),
    },
  ];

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

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm thể loại sách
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

      <CustomDataGrid
        rows={authors}
        columns={columns}
        role={currentUserRole.toLowerCase() as "user" | "manager" | "admin"}
        getRowId={(r) => r._id}
        isLoading={loading}
        onSelectionChange={setSelectedIds}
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
