import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import type { Publisher } from "../../../types/Publisher";
import { publisherService } from "../../../services/publisherService";
import PublisherAddModal from "./components/PublisherAddModal/PublisherAddModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const Publishers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await publisherService.delete(id);
      }
      setPublishers((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);
    } catch (err) {
      console.error(err);
      alert("Xóa thất bại!");
    }
  };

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
      { id: "name", label: "Tên nhà xuất bản", flex: 1 },
      { id: "address", label: "Địa chỉ", flex: 1 },
      { id: "phone", label: "Điện thoại", flex: 1 },
      { id: "email", label: "Email", flex: 1 },
      { id: "taxCode", label: "MST", flex: 1 },
    ];

    if (can("publishers", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Hành động",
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
          Danh sách nhà phân phối
        </Typography>

        <Box display="flex" gap={2}>
          {can("publishers", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm nhà phân phối
            </Button>
          )}
          {can("publishers", "delete") && (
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

      <CustomDataGrid
        isLoading={loading}
        rows={publishers}
        columns={columns}
        getRowId={(row) => row._id}
        onSelectionChange={(ids) => setSelectedIds(ids || [])}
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
