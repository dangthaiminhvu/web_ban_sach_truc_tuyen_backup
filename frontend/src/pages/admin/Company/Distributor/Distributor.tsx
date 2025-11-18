import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";

import type { Distributor } from "../../../../types/Distributor";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import DistributorAddModal from "../components/DistributorAddModal/DistributorAddModal";
import { distributorService } from "../../../../services/distributorService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";

const DistributorPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await distributorService.delete(id);
      }
      setDistributors((prev) =>
        prev.filter((o) => !selectedIds.includes(o._id))
      );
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
          <Chip
            label={
              params.row.status === "ACTIVE" ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"
            }
            color={params.row.status === "ACTIVE" ? "success" : "default"}
            size="small"
            sx={{ minWidth: 100 }}
          />
        ),
      },
    ];

    if (can("distributors", "update")) {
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
          Danh sách nhà phân phối
        </Typography>

        <Box display="flex" gap={2}>
          {can("distributors", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm nhà phân phối
            </Button>
          )}
          {can("distributors", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa nhà phân phối đã chọn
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
          rows={distributors}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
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
