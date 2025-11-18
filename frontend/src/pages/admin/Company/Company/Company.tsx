import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";

import type { Company } from "../../../../types/Company";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import CompanyAddModal from "../components/CompanyAddModal/CompanyAddModal";
import { companyService } from "../../../../services/companyService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";

const CompanyPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await companyService.delete(id);
      }
      setCompanies((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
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
      { id: "name", label: "Tên công ty", flex: 1 },
      { id: "taxCode", label: "Mã số thuế", flex: 1 },
      { id: "storeAddress", label: "Địa chỉ", flex: 1 },
      { id: "mainPhone", label: "Số điện thoại", flex: 1 },
      { id: "mainEmail", label: "Email", flex: 1 },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => {
          const active = params.row.status === "ACTIVE";

          return (
            <Chip
              label={active ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"}
              color={active ? "success" : "default"}
              variant="filled"
              size="small"
              sx={{
                minWidth: 100,
              }}
            />
          );
        },
      },
    ];

    if (can("companies", "update")) {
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
          Danh sách công ty
        </Typography>

        <Box display="flex" gap={2}>
          {can("companies", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm công ty
            </Button>
          )}
          {can("companies", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa công ty đã chọn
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
          rows={companies}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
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
