import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit, Delete } from "@mui/icons-material";
import type { Branch } from "../../../../types/Branch";
import CustomDataGrid from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import BranchAddModal from "../components/BranchAddModal/BranchAddModal";
import { branchService } from "../../../../services/branchService";

const BranchPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Branch | null>(null);

  /** 🔹 Lấy danh sách chi nhánh */
  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await branchService.getAll(); // { success, data }
      if (res.success) {
        setBranches(res.data);
      } else {
        console.warn("Không tải được danh sách chi nhánh");
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách chi nhánh:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Branch) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa chi nhánh */
  const handleDelete = async (row: Branch) => {
    if (!window.confirm("Bạn có chắc muốn xóa chi nhánh này?")) return;
    try {
      await branchService.delete(row._id);
      setBranches((prev) => prev.filter((b) => b._id !== row._id));
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns = [
    {
      id: "companyId",
      label: "Công ty",
      flex: 1,
      renderCell: (params: any) =>
        typeof params.row.companyId === "object"
          ? params.row.companyId?.name
          : params.row.companyName || "—",
    },
    { id: "name", label: "Tên chi nhánh", flex: 1 },
    { id: "address", label: "Địa chỉ", flex: 1 },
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
          Danh sách chi nhánh
        </Typography>

        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Button
            variant="contained"
            color="success"
            onClick={handleAdd}
            sx={{ borderRadius: 2 }}
          >
            + Thêm chi nhánh
          </Button>
        )}
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={branches}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
        />
      )}

      {/* 🔹 Modal thêm/sửa chi nhánh */}
      <BranchAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBranches();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default BranchPage;
