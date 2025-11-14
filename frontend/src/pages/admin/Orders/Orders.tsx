import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

import type { Order } from "../../../types/Order";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { orderService } from "../../../services/orderService";
import OrderAddModal from "./components/OrderAddModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../themes/theme";

const Orders: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);
  console.log("Current user:", currentUser);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Order | null>(null);

  // Lấy danh sách đơn hàng
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAll();
      if (res.success) {
        const mapped = res.data.map((o: any) => ({
          ...o,
          customer: o.accountId
            ? {
                id: o.accountId._id,
                name: `${o.accountId.firstName} ${o.accountId.lastName}`,
              }
            : undefined,
        }));
        setOrders(mapped);
      }
      console.log(res.data);
    } catch (err) {
      console.error("❌ Lỗi khi tải đơn hàng:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Order) => {
    console.log("🧩 Dữ liệu khi edit:", row);

    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      for (const id of selectedIds) {
        await orderService.delete(id);
      }
      setOrders((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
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
      {
        id: "customer",
        label: "Khách hàng",
        flex: 1,
        renderCell: (params: any) => <span>{params.row.customer?.name}</span>,
      },
      {
        id: "orderDate",
        label: "Ngày đặt",
        flex: 1,
        renderCell: (params: any) =>
          new Date(params.row.orderDate).toLocaleString("vi-VN"),
      },
      {
        id: "totalAmount",
        label: "Tổng tiền",
        flex: 1,
        renderCell: (params: any) => `${params.row.totalAmount} ₫`,
      },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
      },
      {
        id: "paymentMethod",
        label: "Thanh toán",
        flex: 1,
      },
    ];

    if (can("orders", "update")) {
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

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách đơn hàng
        </Typography>

        <Box display="flex" gap={2}>
          {can("orders", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm đơn hàng
            </Button>
          )}
          {can("orders", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa đơn hàng đã chọn
            </Button>
          )}
        </Box>
      </Box>

      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          isLoading={loading}
          rows={orders}
          columns={columns}
          getRowId={(row) => row._id}
          onSelectionChange={(ids) => setSelectedIds(ids || [])}
        />
      )}

      <OrderAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchOrders();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default Orders;
