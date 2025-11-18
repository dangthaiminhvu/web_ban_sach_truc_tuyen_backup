import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";
import { Pencil } from "lucide-react";
import { voucherService } from "../../../services/voucherService";
import type { Voucher } from "../../../types/Voucher";
import VoucherAddModal from "./components/VoucherAddModal";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { usePermissions } from "../../../hooks/usePermissions";
import theme from "../../../themes/theme";

const Vouchers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Voucher | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  /** 🔹 Lấy danh sách voucher */
  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const res = await voucherService.getAll(); // { success, data, message? }
      if (res.success) {
        setVouchers(res.data);
      } else {
        console.warn("Không tải được voucher:", res.message);
      }
    } catch (err) {
      console.error("Lỗi khi tải voucher:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Voucher) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa voucher */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các voucher đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await voucherService.delete(id);
      }
      setVouchers((prev) => prev.filter((v) => !selectedIds.includes(v._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      { id: "code", label: "Mã voucher", flex: 1 },
      { id: "description", label: "Mô tả", flex: 2 },
      { id: "discountType", label: "Loại giảm", flex: 1 },
      {
        id: "discountValue",
        label: "Giá trị giảm",
        flex: 1,
        renderCell: (params: any) =>
          params.row.discountType === "PERCENTAGE"
            ? `${params.row.discountValue}%`
            : `${params.row.discountValue.toLocaleString()}₫`,
      },
      {
        id: "minOrderAmount",
        label: "Đơn tối thiểu",
        flex: 1,
      },
      { id: "quantity", label: "Số lượng", flex: 0.7 },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => {
          const map: any = {
            ACTIVE: { label: "HOẠT ĐỘNG", color: "success" },
            EXPIRED: { label: "HẾT HẠN", color: "warning" },
            DELETED: { label: "ĐÃ XÓA", color: "default" },
          };

          const info = map[params.row.status] || map["DELETED"];

          return (
            <Chip
              label={info.label}
              color={info.color}
              size="small"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      { id: "maxDiscount", label: "Giảm tối đa", flex: 1 },
      { id: "usageLimit", label: "Giới hạn sử dụng", flex: 1 },
      { id: "usedCount", label: "Số lượt đã sử dụng", flex: 1 },
      {
        id: "isActive",
        label: "Kích hoạt",
        flex: 1,
        renderCell: (params: any) => (
          <Chip
            label={params.row.isActive ? "ĐÃ KÍCH HOẠT" : "CHƯA KÍCH HOẠT"}
            color={params.row.isActive ? "success" : "default"}
            size="small"
            sx={{ minWidth: 100 }}
          />
        ),
      },
      {
        id: "startDate",
        label: "Ngày bắt đầu",
        flex: 1,
        renderCell: (params: any) =>
          params.row.startDate
            ? new Date(params.row.startDate).toLocaleDateString("vi-VN")
            : "-",
      },
      {
        id: "endDate",
        label: "Ngày kết thúc",
        flex: 1,
        renderCell: (params: any) =>
          params.row.endDate
            ? new Date(params.row.endDate).toLocaleDateString("vi-VN")
            : "-",
      },
    ];

    if (can("vouchers", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main,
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
          Danh sách mã giảm giá
        </Typography>

        <Box display="flex" gap={2}>
          {can("vouchers", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm mã giảm giá
            </Button>
          )}
          {can("vouchers", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa mã giảm giá đã chọn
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
          rows={vouchers}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* 🔹 Modal thêm/sửa */}
      <VoucherAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchVouchers();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default Vouchers;
