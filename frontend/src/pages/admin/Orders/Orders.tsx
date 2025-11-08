import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { Edit } from "@mui/icons-material";
import type { Order } from "../../../types/Order";
import CustomDataGrid from "../../../components/common/CustomDataGrid/CustomDataGrid";
// import OrderAddModal from "./components/OrderAddModal";
import { orderService } from "../../../services/orderService";
import OrderAddModal from "./components/OrderAddModal";

const Orders: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUserRole = storedUser ? JSON.parse(storedUser).role : "";

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Order | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Lấy danh sách đơn hàng
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderService.getAll(); // { success, data }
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

  const columns = [
    {
      id: "customer",
      label: "Khách hàng",
      flex: 1,
      renderCell: (params: any) => (
        <span>{params.row.customer?.name || "-"}</span>
      ),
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
    {
      id: "actions",
      label: "Hành động",
      renderCell: (params: any) => (
        <Edit
          style={{ cursor: "pointer", marginRight: 8 }}
          onClick={() => handleEdit(params.row)}
        />
      ),
    },
  ];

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
        {["ADMIN", "MANAGER"].includes(currentUserRole) && (
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              sx={{ borderRadius: 2 }}
            >
              + Thêm đơn hàng
            </Button>
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ borderRadius: 2 }}
            >
              Xóa đã chọn
            </Button>
          </Box>
        )}
      </Box>

      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={orders}
          columns={columns}
          role={
            ["ADMIN", "MANAGER"].includes(currentUserRole) ? "admin" : "user"
          }
          isLoading={loading}
          getRowId={(row) => row._id}
          onSelectionChange={(selection: any) => {
            console.log("📦 onSelectionChange nhận:", selection);
            const ids: string[] = Array.from(selection?.ids ?? []);
            console.log("✅ Đã chuyển thành mảng:", ids);
            setSelectedIds(ids);
          }}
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
