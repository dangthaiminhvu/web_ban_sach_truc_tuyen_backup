import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  IconButton,
  CircularProgress,
  Typography,
  Box,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import type { Order } from "../../../../types/Order";
import type { Book } from "../../../../types/Book";
import type { OrderDetail } from "../../../../types/OrderDetail";
import { orderService } from "../../../../services/orderService";
import { bookService } from "../../../../services/bookService";
import type { Account } from "../../../../types/Account";
import { accountService } from "../../../../services/accountService";

interface OrderAddModalProps {
  open: boolean;
  onClose: () => void;
  editData?: Order | null;
  onSuccess?: () => void;
}

const OrderAddModal: React.FC<OrderAddModalProps> = ({
  open,
  onClose,
  editData,
  onSuccess,
}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<{
    accountId: string;
    orderDate: string;
    totalAmount: number;
    status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
    paymentMethod: "CASH" | "CREDIT_CARD" | "BANK_TRANSFER";
    shippingAddress: string;
    orderDetails: OrderDetail[];
  }>({
    accountId: "",
    orderDate: new Date().toISOString(),
    totalAmount: 0,
    status: "PENDING",
    paymentMethod: "CASH",
    shippingAddress: "",
    orderDetails: [],
  });

  const [users, setUsers] = useState<Account[]>([]);

  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const [userRes, bookRes] = await Promise.all([
          accountService.getAll(1, 100, "USER", "ACTIVE"),
          bookService.getAll(),
        ]);

        console.log("DEBUG users:", userRes?.data);
        console.log("DEBUG books count:", bookRes?.data?.length);

        setUsers(userRes?.data || []);
        setBooks(bookRes?.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [open]);

  // ✅ Sau khi users đã load, mới nạp dữ liệu editData
  useEffect(() => {
    if (!editData) {
      setFormData({
        accountId: "",
        orderDate: new Date().toISOString(),
        totalAmount: 0,
        status: "PENDING",
        paymentMethod: "CASH",
        shippingAddress: "",
        orderDetails: [],
      });
      return;
    }

    if (users.length === 0) return; // ⏳ Chờ users load xong

    setFormData({
      accountId:
        typeof editData.accountId === "object"
          ? editData.accountId?._id || ""
          : editData.accountId || "",
      orderDate: editData.orderDate || new Date().toISOString(),
      totalAmount: editData.totalAmount || 0,
      status: editData.status || "PENDING",
      paymentMethod: editData.paymentMethod || "CASH",
      shippingAddress: editData.shippingAddress || "",
      orderDetails:
        editData.orderDetails?.map((d) => ({
          _id: d._id,
          orderId: d.orderId,
          bookId: d.bookId,
          quantity: d.quantity,
          price: d.price,
          book: d.book, // backend trả object book nếu cần .-.)
        })) || [],
    });
  }, [editData, users]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ---- ORDER DETAILS ----
  const handleDetailChange = (
    index: number,
    field: keyof OrderDetail,
    value: any
  ) => {
    setFormData((prev) => {
      const details = prev.orderDetails ? [...prev.orderDetails] : [];
      details[index] = { ...details[index], [field]: value };
      // tự cập nhật giá nếu đổi book hoặc quantity
      if (field === "bookId") {
        const selectedBook = books.find((b) => b._id === value);
        if (selectedBook) details[index].price = selectedBook.price;
      }
      return { ...prev, orderDetails: details };
    });
  };

  const handleAddDetail = () => {
    setFormData((prev) => ({
      ...prev,
      orderDetails: [
        ...(prev.orderDetails || []),
        { _id: "", orderId: "", bookId: "", quantity: 1, price: 0 },
      ],
    }));
  };

  const handleRemoveDetail = (index: number) => {
    setFormData((prev) => {
      const details = prev.orderDetails ? [...prev.orderDetails] : [];
      details.splice(index, 1);
      return { ...prev, orderDetails: details };
    });
  };

  const totalAmount =
    formData.orderDetails?.reduce(
      (sum, d) => sum + (d.price || 0) * (d.quantity || 0),
      0
    ) || 0;

  // ---- SUBMIT ----
  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = { ...formData, totalAmount };
      if (editData?._id) {
        await orderService.update(editData._id, payload);
      } else {
        await orderService.create(payload);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {editData ? "Chỉnh sửa đơn hàng" : "Thêm đơn hàng"}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid size={6}>
            <TextField
              select
              label="Khách hàng"
              name="accountId"
              fullWidth
              value={formData.accountId}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, accountId: e.target.value }))
              }
            >
              {users.map((user) => (
                <MenuItem key={user._id} value={user._id}>
                  {user.username} ({user.firstName} {user.lastName})
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={6}>
            <TextField
              label="Ngày đặt"
              name="orderDate"
              type="datetime-local"
              fullWidth
              value={formData.orderDate?.slice(0, 16)}
              onChange={handleChange}
            />
          </Grid>
          <Grid size={6}>
            <TextField
              select
              label="Trạng thái"
              name="status"
              fullWidth
              value={formData.status}
              onChange={handleChange}
            >
              {["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELED"].map(
                (s) => (
                  <MenuItem key={s} value={s}>
                    {s}
                  </MenuItem>
                )
              )}
            </TextField>
          </Grid>
          <Grid size={6}>
            <TextField
              select
              label="Thanh toán"
              name="paymentMethod"
              fullWidth
              value={formData.paymentMethod}
              onChange={handleChange}
            >
              {["CASH", "CREDIT_CARD", "BANK_TRANSFER"].map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={12}>
            <TextField
              label="Địa chỉ giao hàng"
              name="shippingAddress"
              fullWidth
              value={formData.shippingAddress}
              onChange={handleChange}
            />
          </Grid>

          {/* ---- ORDER DETAILS ---- */}
          <Grid size={12}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="subtitle1">Chi tiết đơn hàng</Typography>
              <Button variant="outlined" size="small" onClick={handleAddDetail}>
                + Thêm sản phẩm
              </Button>
            </Box>

            {formData.orderDetails?.map((detail, index) => (
              <Grid
                container
                spacing={1}
                key={detail._id ?? `${index}-${detail.bookId ?? "new"}`}
                sx={{
                  mt: 1,
                  mb: 1,
                  border: "1px solid #ccc",
                  borderRadius: 1,
                  p: 1,
                }}
              >
                <Grid size={5}>
                  <TextField
                    select
                    label="Sản phẩm"
                    fullWidth
                    value={detail.bookId}
                    onChange={(e) =>
                      handleDetailChange(index, "bookId", e.target.value)
                    }
                  >
                    {books.map((b) => (
                      <MenuItem key={b._id} value={b._id}>
                        {b.title}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                <Grid size={2}>
                  <TextField
                    label="Số lượng"
                    type="number"
                    fullWidth
                    value={detail.quantity}
                    onChange={(e) =>
                      handleDetailChange(
                        index,
                        "quantity",
                        Number(e.target.value)
                      )
                    }
                  />
                </Grid>
                <Grid size={3}>
                  <TextField
                    label="Giá"
                    type="number"
                    fullWidth
                    value={detail.price}
                    onChange={(e) =>
                      handleDetailChange(index, "price", Number(e.target.value))
                    }
                  />
                </Grid>
                <Grid size={1} display="flex" alignItems="center">
                  <Typography>
                    {(detail.quantity || 0) * (detail.price || 0)} ₫
                  </Typography>
                </Grid>
                <Grid size={1} display="flex" alignItems="center">
                  <IconButton
                    color="error"
                    onClick={() => handleRemoveDetail(index)}
                  >
                    <Delete />
                  </IconButton>
                </Grid>
              </Grid>
            ))}

            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Tổng tiền: {totalAmount} ₫
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? <CircularProgress size={20} /> : "Lưu"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderAddModal;
