import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";
import type { Banner } from "../../../types/Banner";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import BannerAddModal from "./components/BannerAddModal/BannerAddModal";
import { bannerService } from "../../../services/bannerService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
dayjs.extend(utc);
dayjs.extend(timezone);

const BannerPage: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Banner | null>(null);

  /** 🔹 Lấy danh sách banner */
  const fetchBanners = async () => {
    setLoading(true);
    try {
      const res = await bannerService.getAll(); // { success, data }
      if (res.success) {
        setBanners(res.data);
      } else {
        console.warn("Không tải được danh sách banner");
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách banner:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  /** 🔹 Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** 🔹 Mở modal chỉnh sửa */
  const handleEdit = (row: Banner) => {
    setEditData(row);
    setOpenModal(true);
  };

  /** 🔹 Xóa banner */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các banner đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await bannerService.delete(id);
      }
      setBanners((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

  /** 🔹 Cấu hình cột */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      { id: "title", label: "Tiêu đề", flex: 1 },
      {
        id: "imageUrl",
        label: "Ảnh",
        flex: 1,
        renderCell: (params: any) =>
          params.row.imageUrl ? (
            <img src={params.row.imageUrl} alt="banner" style={{ width: 80 }} />
          ) : (
            "—"
          ),
      },
      { id: "linkUrl", label: "Liên kết", flex: 1 },
      { id: "position", label: "Vị trí", flex: 1 },
      {
        id: "startDate",
        label: "Ngày bắt đầu",
        renderCell: (params: any) =>
          params.row.startDate
            ? dayjs
                .utc(params.row.startDate)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "",
      },
      {
        id: "endDate",
        label: "Ngày kết thúc",
        renderCell: (params: any) =>
          params.row.endDate
            ? dayjs
                .utc(params.row.endDate)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "",
      },
      {
        id: "createdAt",
        label: "Tạo lúc",
        flex: 1,
        renderCell: (params: any) =>
          new Date(params.row.createdAt).toLocaleString("vi-VN"),
      },
      {
        id: "updatedAt",
        label: "Cập nhật lần cuối",
        flex: 1,
        renderCell: (params: any) =>
          new Date(params.row.updatedAt).toLocaleString("vi-VN"),
      },
      {
        id: "isActive",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => (
          <Chip
            label={params.row.isActive ? "ĐANG HIỂN THỊ" : "ĐANG ẨN"}
            color={params.row.isActive ? "success" : "default"}
            size="small"
            variant="filled"
            sx={{
              fontWeight: 500,
              minWidth: 100,
            }}
          />
        ),
      },
    ];

    if (can("books", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params: any) => (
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
          Danh sách Banner
        </Typography>

        <Box display="flex" gap={2}>
          {can("banners", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm Banner
            </Button>
          )}

          {can("banners", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa Banner đã chọn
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
          rows={banners}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      {/* 🔹 Modal thêm/sửa Banner */}
      <BannerAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBanners();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default BannerPage;
