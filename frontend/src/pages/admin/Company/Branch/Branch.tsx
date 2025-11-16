import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";

import type { Branch } from "../../../../types/Branch";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import BranchAddModal from "../components/BranchAddModal/BranchAddModal";
import { branchService } from "../../../../services/branchService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";

const BranchPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await branchService.delete(id);
      }
      setBranches((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột */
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
        renderCell: (params: any) => {
          const isActive = params.row.status === "ACTIVE";

          return (
            <Chip
              label={isActive ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"}
              color={isActive ? "success" : "default"}
              size="small"
              variant={isActive ? "filled" : "outlined"}
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
    ];

    if (can("branches", "update")) {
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

        <Box display="flex" gap={2}>
          {can("branches", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm chi nhánh
            </Button>
          )}

          {can("branches", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa chi nhánh đã chọn
            </Button>
          )}
        </Box>
      </Box>

      {/* 🔹 Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={branches}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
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
