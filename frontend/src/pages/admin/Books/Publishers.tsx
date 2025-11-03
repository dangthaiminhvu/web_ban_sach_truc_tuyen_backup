import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { Publisher } from "../../../types/Publisher";
import { publisherService } from "../../../services/publisherService";
import PublisherAddModal from "./components/PublisherAddModal/PublisherAddModal";

const Publishers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Publisher | null>(null);

  const fetchPublishers = async () => {
    setLoading(true);
    try {
      const res = await publisherService.getAll(); // { success, data, message }
      console.log("🔥 publishers trả về từ API:", res); // gắn đây để xem API trả về gì
      setPublishers(res.data || []); // Lấy mảng Publisher[]
    } catch (err) {
      console.error("Lỗi tải nhà xuất bản:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishers();
  }, []);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Publisher) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDelete = async (row: Publisher) => {
    if (!window.confirm("Xác nhận xóa nhà xuất bản này?")) return;
    try {
      await publisherService.delete(row._id);
      setPublishers((prev) => prev.filter((p) => p._id !== row._id));
    } catch {
      alert("Xóa thất bại");
    }
  };

  const columns = [
    { id: "name", label: "Tên nhà xuất bản", flex: 1 },
    { id: "address", label: "Địa chỉ", flex: 1 },
    { id: "phone", label: "Điện thoại", flex: 1 },
    { id: "email", label: "Email", flex: 1 },
    { id: "taxCode", label: "MST", flex: 1 },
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
          Danh sách nhà xuất bản
        </Typography>
        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="success"
            onClick={handleAdd}
            sx={{ borderRadius: 2 }}
          >
            + Thêm nhà xuất bản
          </Button>
        )}
      </Box>

      <CustomDataGrid
        rows={publishers}
        columns={columns}
        role={["ADMIN"].includes(currentUserRole) ? "admin" : "user"}
        getRowId={(r) => r._id}
      />

      <PublisherAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchPublishers();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default Publishers;
