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
  Autocomplete,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import type { Order } from "../../../../../types/Order";
import type { Book } from "../../../../../types/Book";
import type { OrderDetail } from "../../../../../types/OrderDetail";
import { orderService } from "../../../../../services/orderService";
import { bookService } from "../../../../../services/bookService";
import type { Account } from "../../../../../types/Account";
import { accountService } from "../../../../../services/accountService";
import { useAuth } from "../../../../../hooks/useAuth";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { orderDetailService } from "../../../../../services/orderDetailService";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";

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
  const { user: currentUser } = useAuth(); // lấy user hiện tại
  const { can } = usePermissions(currentUser ?? undefined);
  const [removedDetailIds, setRemovedDetailIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<any>({});

  const notification = useNotification();

  const validate = () => {
    const errs: any = {};

    // ----- Bắt buộc -----
    if (!formData.accountId?.trim())
      errs.accountId = "Vui lòng chọn khách hàng";
    if (!formData.orderDate) errs.orderDate = "Vui lòng chọn ngày đặt";
    if (!formData.status?.trim()) errs.status = "Vui lòng chọn trạng thái";
    if (!formData.paymentMethod?.trim())
      errs.paymentMethod = "Vui lòng chọn phương thức thanh toán";
    if (!formData.shippingAddress?.trim())
      errs.shippingAddress = "Vui lòng nhập địa chỉ giao hàng";

    // ----- Giới hạn ký tự -----
    if (formData.shippingAddress?.length > 400)
      errs.shippingAddress = "Không được vượt quá 400 ký tự";

    // ----- ORDER DETAILS -----
    formData.orderDetails?.forEach((d, index) => {
      // bookId bắt buộc
      if (!d.bookId)
        errs[`orderDetails.${index}.bookId`] = "Vui lòng chọn sản phẩm";

      // quantity: bắt buộc, số nguyên, >=1
      if (d.quantity == null || d.quantity <= 0)
        errs[`orderDetails.${index}.quantity`] = "Số lượng phải lớn hơn 0";
      else if (!Number.isInteger(d.quantity))
        errs[`orderDetails.${index}.quantity`] = "Số lượng phải là số nguyên";

      // price: không âm
      if (d.price == null || d.price < 0)
        errs[`orderDetails.${index}.price`] = "Giá không được âm";
    });

    return errs;
  };

  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const [userRes, bookRes] = await Promise.all([
          accountService.getAll(0, 100, undefined, "ACTIVE"), // không truyền role, backend tự filter theo quyền
          bookService.getAll(),
        ]);

        setUsers(userRes?.data || []);
        setBooks(bookRes?.data || []);
      } catch (err: any) {
        console.error("Lỗi khi tải dữ liệu:", err);

        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Không tải được dữ liệu người dùng hoặc sách."
        );
      }
    };

    fetchData();
  }, [open]);

  // Sau khi users đã load, mới nạp dữ liệu editData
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

    if (users.length === 0) return; // Chờ users load xong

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

  const handleRemoveDetail = (detail: OrderDetail) => {
    if (detail._id && !detail._id.startsWith("new-")) {
      setRemovedDetailIds((prev) => [...prev, detail._id!]);
    }

    setFormData((prev) => ({
      ...prev,
      orderDetails: prev.orderDetails.filter((d) => d._id !== detail._id),
    }));
  };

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
        {
          _id: `new-${Date.now()}`,
          bookId: "",
          quantity: 1,
          price: 0,
        },
      ],
    }));
  };

  const totalAmount =
    formData.orderDetails?.reduce(
      (sum, d) => sum + (d.price || 0) * (d.quantity || 0),
      0
    ) || 0;

  const handleSubmit = async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      let orderId = editData?._id;

      // Tạo / cập nhật ORDER trước
      const orderPayload = {
        accountId: formData.accountId,
        orderDate: formData.orderDate,
        totalAmount,
        status: formData.status,
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
      };

      if (orderId) {
        await orderService.update(orderId, orderPayload);
      } else {
        const created = await orderService.create(orderPayload);
        orderId = created.data._id;
      }

      // Xử lý ORDER DETAIL (tạo mới + update)
      for (const d of formData.orderDetails) {
        if (!d._id || d._id.startsWith("new-")) {
          // tạo mới
          await orderDetailService.create({
            orderId,
            bookId: d.bookId,
            quantity: d.quantity,
            price: d.price,
          });
        } else {
          // update
          await orderDetailService.update(d._id, {
            bookId: d.bookId,
            quantity: d.quantity,
            price: d.price,
          });
        }
      }

      // Xóa những cái đã bị remove
      for (const id of removedDetailIds) {
        await orderDetailService.delete(id);
      }

      notification.showModal(
        "success",
        "Thành công!",
        orderId ? "Cập nhật đơn hàng thành công." : "Tạo đơn hàng thành công."
      );
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Submit error:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể lưu đơn hàng. Vui lòng thử lại."
      );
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
            <Autocomplete
              options={users}
              getOptionLabel={(user) =>
                `${user.username} (${user.firstName} ${user.lastName})`
              }
              value={users.find((u) => u._id === formData.accountId) || null}
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  accountId: newValue?._id || "",
                }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Khách hàng"
                  error={!!errors.accountId}
                  helperText={errors.accountId}
                  fullWidth
                />
              )}
              isOptionEqualToValue={(option, value) => option._id === value._id}
            />
          </Grid>
          <Grid size={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="vi">
              <DateTimePicker
                label="Thời gian đặt"
                value={formData.orderDate ? dayjs(formData.orderDate) : null}
                onChange={(newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    orderDate: newValue ? dayjs(newValue).toISOString() : "",
                  }))
                }
                format="DD/MM/YYYY HH:mm"
                slotProps={{
                  textField: {
                    fullWidth: true,
                  },
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid size={6}>
            <TextField
              select
              label="Trạng thái"
              name="status"
              fullWidth
              value={formData.status}
              onChange={handleChange}
              error={!!errors.status}
              helperText={errors.status}
            >
              <MenuItem value="">== Chọn trạng thái ==</MenuItem>
              {[
                { value: "PENDING", label: "CHỜ XỬ LÝ" },
                { value: "PAID", label: "ĐÃ THANH TOÁN" },
                { value: "SHIPPED", label: "ĐÃ GIAO HÀNG" },
                { value: "COMPLETED", label: "HOÀN THÀNH" },
                { value: "CANCELED", label: "ĐÃ HỦY" },
              ].map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={6}>
            <TextField
              select
              label="Phương thức thanh toán"
              name="paymentMethod"
              fullWidth
              value={formData.paymentMethod}
              onChange={handleChange}
              error={!!errors.paymentMethod}
              helperText={errors.paymentMethod}
            >
              <MenuItem value="">== Chọn phương thức thanh toán ==</MenuItem>
              {[
                { value: "CASH", label: "Tiền mặt" },
                { value: "CREDIT_CARD", label: "Thẻ tín dụng" },
                { value: "BANK_TRANSFER", label: "Chuyển khoản ngân hàng" },
              ].map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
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
              error={!!errors.shippingAddress}
              helperText={errors.shippingAddress}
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
              <Button
                size="small"
                onClick={handleAddDetail}
                disabled={!can("orders", "create")}
              >
                + Thêm sản phẩm
              </Button>
            </Box>

            {formData.orderDetails?.map((detail, index) => (
              <Grid
                container
                spacing={1}
                key={detail._id || detail.bookId || index}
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
                    error={!!errors[`orderDetails.${index}.bookId`]}
                    helperText={errors[`orderDetails.${index}.bookId`]}
                  >
                    <MenuItem value="">== Chọn sản phẩm ==</MenuItem>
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
                    error={!!errors[`orderDetails.${index}.quantity`]}
                    helperText={errors[`orderDetails.${index}.quantity`]}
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
                    label="Giá (VNĐ)"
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
                    {(detail.quantity || 0) * (detail.price || 0)} VNĐ
                  </Typography>
                </Grid>
                <Grid size={1} display="flex" alignItems="center">
                  <IconButton
                    color="error"
                    onClick={() => handleRemoveDetail(detail)}
                  >
                    <Delete />
                  </IconButton>
                </Grid>
              </Grid>
            ))}

            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Tổng tiền: {totalAmount} VNĐ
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
          {loading ? <CircularProgress size={24} /> : "Lưu"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OrderAddModal;
