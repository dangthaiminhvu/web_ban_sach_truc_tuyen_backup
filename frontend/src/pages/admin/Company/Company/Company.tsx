import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import type { Company } from "../../../../types/Company";
import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import CompanyAddModal from "../components/CompanyAddModal/CompanyAddModal";
import { companyService } from "../../../../services/companyService";

const CompanyPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Company | null>(null);

  /** 🔹 Lấy danh sách công ty */
  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companyService.getAll(); // { success, data, message? }
      if (res.success) {
        setCompanies(res.data);
      } else {
        console.warn("Không tải được danh sách công ty:", res.message);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách công ty:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Company) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa công ty */
  const handleDelete = async (row: Company) => {
    if (!window.confirm("Bạn có chắc muốn xóa công ty này?")) return;
    try {
      await companyService.delete(row._id);
      setCompanies((prev) => prev.filter((c) => c._id !== row._id));
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns = [
    { id: "name", label: "Tên công ty", flex: 1 },
    { id: "taxCode", label: "Mã số thuế", flex: 1 },
    { id: "storeAddress", label: "Địa chỉ", flex: 1 },
    { id: "mainPhone", label: "Số điện thoại", flex: 1 },
    { id: "mainEmail", label: "Email", flex: 1 },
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
          Danh sách công ty
        </Typography>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="success"
            onClick={handleAdd}
            sx={{ borderRadius: 2 }}
          >
            + Thêm công ty
          </Button>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={companies}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
        />
      )}

      {/* 🔹 Modal thêm/sửa công ty */}
      <CompanyAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchCompanies();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default CompanyPage;
