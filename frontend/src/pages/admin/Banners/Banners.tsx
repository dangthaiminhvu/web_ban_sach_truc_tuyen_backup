import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import type { Banner } from "../../../types/Banner";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
import BannerAddModal from "./components/BannerAddModal/BannerAddModal";
import { bannerService } from "../../../services/bannerService";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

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
  const columns = [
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
      id: "isActive",
      label: "Trạng thái",
      flex: 1,
      renderCell: (params: any) => (
        <span
          style={{
            color: params.row.isActive ? "green" : "gray",
            fontWeight: 500,
          }}
        >
          {params.row.isActive ? "Đang hiển thị" : "Ẩn"}
        </span>
      ),
    },
    {
      id: "actions",
      label: "Hành động",
      renderCell: (params: any) => (
        <Pencil
          onClick={() => handleEdit(params.row)}
          style={{
            cursor: "pointer",
            marginRight: 8,
            color: theme.palette.primary.main, // Lấy màu từ theme
          }}
        />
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
