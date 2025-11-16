import React, { useEffect, useMemo, useState } from "react";
import { Box, Button, Chip, CircularProgress, Typography } from "@mui/material";

import type { Order } from "../../../types/Order";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import { orderService } from "../../../services/orderService";
import OrderAddModal from "./components/OrderAddModal/OrderAddModal";
import { usePermissions } from "../../../hooks/usePermissions";
import { Eye, Pencil } from "lucide-react";
import theme from "../../../themes/theme";
import OrderDetailViewModal from "./components/OrderDetailViewModal/OrderDetailViewModal";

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
  const [openDetailModal, setOpenDetailModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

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
        label: "Tổng tiền (VNĐ)",
        flex: 1,
        renderCell: (params: any) => `${params.row.totalAmount}`,
      },
      {
        id: "status",
        label: "Trạng thái",
        flex: 1,
        renderCell: (params: any) => {
          let color:
            | "default"
            | "primary"
            | "secondary"
            | "error"
            | "info"
            | "success"
            | "warning" = "default";
          let statusLabel = params.row.status; // Giữ nguyên để fallback nếu không match
          switch (params.row.status) {
            case "PENDING":
              color = "warning";
              statusLabel = "CHỜ XỬ LÝ";
              break;
            case "PAID":
              color = "info";
              statusLabel = "ĐÃ THANH TOÁN";
              break;
            case "SHIPPED":
              color = "primary";
              statusLabel = "ĐÃ GIAO HÀNG";
              break;
            case "COMPLETED":
              color = "success";
              statusLabel = "HOÀN THÀNH";
              break;
            case "CANCELED":
              color = "error";
              statusLabel = "ĐÃ HỦY";
              break;
          }
          return (
            <Chip
              label={statusLabel}
              color={color}
              variant="filled"
              size="small"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      {
        id: "paymentMethod",
        label: "Phương thức thanh toán",
        flex: 2,
        renderCell: (params: any) => {
          let methodLabel = params.row.paymentMethod;
          switch (params.row.paymentMethod) {
            case "CASH":
              methodLabel = "Tiền mặt";
              break;
            case "CREDIT_CARD":
              methodLabel = "Thẻ tín dụng";
              break;
            case "BANK_TRANSFER":
              methodLabel = "Chuyển khoản ngân hàng";
              break;
          }
          return methodLabel;
        },
      },
      {
        id: "shippingAddress",
        label: "Địa chỉ giao hàng",
        flex: 1.5,
      },
      {
        id: "createdAt",
        label: "Tạo lúc",
        flex: 2,
        renderCell: (params: any) =>
          params.row.createdAt
            ? new Date(params.row.createdAt).toLocaleString("vi-VN")
            : "-",
      },
      {
        id: "updatedAt",
        label: "Cập nhật lúc",
        flex: 2,
        renderCell: (params: any) =>
          params.row.updatedAt
            ? new Date(params.row.updatedAt).toLocaleString("vi-VN")
            : "-",
      },
    ];

    if (can("orders", "update")) {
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
    if (can("orders", "read")) {
      baseColumns.push({
        id: "viewDetails",
        label: "Xem chi tiết",
        renderCell: (params) => (
          <div
            onClick={(event) => {
              event.stopPropagation();
              setSelectedOrder(params.row);
              setOpenDetailModal(true);
            }}
            style={{ cursor: "pointer", display: "flex", alignItems: "center" }}
          >
            <Eye color={theme.palette.primary.main} />
          </div>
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

      <OrderDetailViewModal
        open={openDetailModal}
        onClose={() => {
          setOpenDetailModal(false);
          setSelectedOrder(null);
        }}
        order={selectedOrder}
        onSuccess={() => fetchOrders()}
      />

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
