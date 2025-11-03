import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import type { Distributor } from "../../../../types/Distributor";
import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import DistributorAddModal from "../components/DistributorAddModal/DistributorAddModal";
import { distributorService } from "../../../../services/distributorService";

const DistributorPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Distributor | null>(null);

  /** 🔹 Lấy danh sách nhà phân phối */
  const fetchDistributors = async () => {
    setLoading(true);
    try {
      const res = await distributorService.getAll();
      if (res.success) {
        setDistributors(res.data);
      } else {
        console.warn("Không tải được danh sách nhà phân phối:", res.message);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách nhà phân phối:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Distributor) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa nhà phân phối */
  const handleDelete = async (row: Distributor) => {
    if (!window.confirm("Bạn có chắc muốn xóa nhà phân phối này?")) return;
    try {
      await distributorService.delete(row._id);
      setDistributors((prev) => prev.filter((d) => d._id !== row._id));
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns = [
    { id: "name", label: "Tên nhà phân phối", flex: 1 },
    {
      id: "companyId",
      label: "Công ty",
      flex: 1,
      renderCell: (params: any) => params.row.companyId?.name || "—",
    },
    { id: "address", label: "Địa chỉ", flex: 1 },
    { id: "contactPerson", label: "Người liên hệ", flex: 1 },
    { id: "phone", label: "Số điện thoại", flex: 1 },
    { id: "email", label: "Email", flex: 1 },
    {
      id: "status",
      label: "Trạng thái",
      flex: 1,
      renderCell: (params: any) => (
        <span
          style={{
            color: params.row.status === "ACTIVE" ? "green" : "gray",
            fontWeight: 500,
          }}
        >
          {params.row.status === "ACTIVE" ? "Hoạt động" : "Ngừng hoạt động"}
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
          Danh sách nhà phân phối
        </Typography>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="success"
            onClick={handleAdd}
            sx={{ borderRadius: 2 }}
          >
            + Thêm nhà phân phối
          </Button>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={distributors}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
        />
      )}

      {/* 🔹 Modal thêm/sửa nhà phân phối */}
      <DistributorAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchDistributors();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default DistributorPage;
