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
import type { AccountVoucher } from "../../../../../types/AccountVoucher";
import { accountService } from "../../../../../services/accountService";
import { useAuth } from "../../../../../hooks/useAuth";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { orderDetailService } from "../../../../../services/orderDetailService";
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";
import { accountVoucherService } from "../../../../../services/accountVoucherService";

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
    status: "PENDING" | "PAID" | "SHIPPED" | "COMPLETED" | "CANCELED";
    paymentMethod: "CASH" | "CREDIT_CARD" | "BANK_TRANSFER";
    shippingAddress: string;
    orderDetails: OrderDetail[];
    accountVoucherId: string | null;
  }>({
    accountId: "",
    orderDate: new Date().toISOString(),
    status: "PENDING",
    paymentMethod: "CASH",
    shippingAddress: "",
    orderDetails: [],
    accountVoucherId: null,
  });

  const [users, setUsers] = useState<Account[]>([]);
  const [userVouchers, setUserVouchers] = useState<AccountVoucher[]>([]);
  const { user: currentUser } = useAuth(); // lấy user hiện tại
  const { can } = usePermissions(currentUser ?? undefined);
  const [removedDetailIds, setRemovedDetailIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<any>({});

  const [userSearch, setUserSearch] = useState("");
  const debouncedUserSearch = useDebounce(userSearch, 400);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // --- THÊM STATE CHO BOOK SEARCH ---
  const [bookSearch, setBookSearch] = useState("");
  const debouncedBookSearch = useDebounce(bookSearch, 400);
  const [loadingBooks, setLoadingBooks] = useState(false);

  // Logic: Chỉ cho phép sửa sản phẩm khi đang tạo mới HOẶC trạng thái là PENDING
  // Nếu đã PAID, SHIPPED, COMPLETED, CANCELED -> Khóa lại.
  const canEditItems = !editData || formData.status === "PENDING";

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

  // 1. Tìm kiếm User (Khách hàng)
  useEffect(() => {
    if (!open) return;
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        // Backend tự filter role dựa trên logic của bạn, ở đây chỉ cần truyền search
        const res = await accountService.getAll(
          0,
          20,
          debouncedUserSearch,
          "ACTIVE"
        );
        setUsers(res?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingUsers(false);
      }
    };
    fetchUsers();
  }, [open, debouncedUserSearch]);

  // 2. Tìm kiếm Book (Sản phẩm)
  useEffect(() => {
    if (!open) return;
    const fetchBooks = async () => {
      setLoadingBooks(true);
      try {
        const res = await bookService.get(0, 20, {
          search: debouncedBookSearch,
        });
        setBooks(res?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingBooks(false);
      }
    };
    fetchBooks();
  }, [open, debouncedBookSearch]);

  // 3. Tải danh sách Voucher của Khách hàng
  useEffect(() => {
    if (!open || editData || !formData.accountId) {
      setUserVouchers([]);
      return;
    }

    const fetchVouchers = async () => {
      try {
        // Backend cần hỗ trợ filter theo accountId VÀ isUsedUp=false
        const res = await accountVoucherService.get(0, 50, {
          accountId: formData.accountId,
          isUsedUp: false, // Chỉ lấy các voucher còn lượt dùng
          // Có thể thêm filter status 'ACTIVE' cho voucher gốc
        });
        setUserVouchers(res?.data || []);
      } catch (err) {
        console.error("Lỗi tải voucher:", err);
      }
    };
    fetchVouchers();
  }, [open, editData, formData.accountId]);

  // Sau khi users đã load, mới nạp dữ liệu editData
  useEffect(() => {
    if (!editData) {
      setFormData({
        accountId: "",
        orderDate: new Date().toISOString(),
        // Bỏ totalAmount
        status: "PENDING",
        paymentMethod: "CASH",
        shippingAddress: "",
        orderDetails: [],
        accountVoucherId: null, // Khởi tạo
      });
      return;
    }

    // Cần thêm điều kiện nếu editData.voucherId là object thì lấy _id,
    // nhưng vì Admin không thể đổi voucher cho đơn hàng cũ nên ta không cần map accountVoucherId ở đây.
    // Ta chỉ quan tâm đến các trường thông tin cơ bản

    if (users.length === 0) return; // Chờ users load xong

    setFormData({
      accountId:
        typeof editData.accountId === "object"
          ? editData.accountId?._id || ""
          : editData.accountId || "",
      orderDate: editData.orderDate || new Date().toISOString(),
      // Bỏ totalAmount: editData.totalAmount || 0,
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
      accountVoucherId: null, // Luôn reset khi edit (Admin không được sửa)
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

  const subTotalCalculated =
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
      const orderId = editData?._id; // Chuẩn bị payload chung

      const payload: any = {
        accountId: formData.accountId,
        orderDate: formData.orderDate, // BỎ totalAmount: totalAmount,
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
        orderDetails: formData.orderDetails.map((d) => ({
          // Khi tạo mới/thêm item, ta gửi giá (price) lên, backend sẽ kiểm tra lại giá
          _id: d._id?.startsWith("new-") ? undefined : d._id,
          bookId: d.bookId,
          quantity: d.quantity,
          price: d.price,
        })), // THÊM flag này để Backend biết không xóa cart của User khi Admin tạo đơn hộ
        fromCart: false,
      };

      if (orderId) {
        // --- CHẾ ĐỘ UPDATE ---
        // 1. KHÔNG gửi 'status', 'accountVoucherId' lên
        await orderService.update(orderId, payload); // 2. Xử lý xóa các item đã bị remove khỏi list
        for (const id of removedDetailIds) {
          await orderDetailService.delete(id);
        }
      } else {
        // --- CHẾ ĐỘ CREATE ---
        // Gửi kèm status VÀ accountVoucherId
        payload.status = formData.status;
        payload.accountVoucherId = formData.accountVoucherId;
        await orderService.create(payload);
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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "80vh" },
      }}
    >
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
              disabled={!!editData}
              value={
                users.find((u) => u._id === formData.accountId) ||
                (editData?.accountId &&
                typeof editData.accountId === "object" &&
                (editData.accountId as any)._id === formData.accountId
                  ? (editData.accountId as Account)
                  : null) ||
                null
              }
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  accountId: newValue?._id || "",
                }));
              }}
              filterOptions={(x) => x}
              loading={loadingUsers}
              onInputChange={(_, newInputValue, reason) => {
                if (reason === "input") setUserSearch(newInputValue);
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Khách hàng"
                  error={!!errors.accountId}
                  helperText={errors.accountId}
                  fullWidth
                  placeholder="Tìm khách hàng..."
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingUsers ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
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
              disabled={!!editData}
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
              disabled={!canEditItems}
              required
              fullWidth
              value={formData.shippingAddress}
              onChange={handleChange}
              error={!!errors.shippingAddress}
              helperText={errors.shippingAddress}
            />
          </Grid>

          {/* ---- TRƯỜNG CHỌN VOUCHER ---- */}
          <Grid size={12}>
            <Autocomplete
              options={userVouchers}
              disabled={!formData.accountId || !!editData}
              getOptionLabel={(accountVoucher) =>
                `${
                  (accountVoucher.voucher as any)?.code || "Mã không tên"
                } - Giảm ${(accountVoucher.voucher as any)?.discountValue} ${
                  (accountVoucher.voucher as any)?.discountType === "PERCENTAGE"
                    ? "%"
                    : "VNĐ"
                }`
              }
              value={
                userVouchers.find((v) => v._id === formData.accountVoucherId) ||
                null
              }
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  accountVoucherId: newValue?._id || null,
                }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Mã giảm giá (Voucher)"
                  fullWidth
                  helperText={
                    !formData.accountId
                      ? "Vui lòng chọn khách hàng để xem Voucher"
                      : !!editData
                      ? "Không thể thay đổi voucher khi đang chỉnh sửa đơn hàng"
                      : ""
                  }
                />
              )}
              isOptionEqualToValue={(option, value) => option._id === value._id}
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
                disabled={!can("orders", "create") || !canEditItems}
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
                  <Autocomplete
                    options={books}
                    disabled={!canEditItems}
                    getOptionLabel={(option) => option.title}
                    value={
                      books.find((b) => b._id === detail.bookId) ||
                      (detail.book as Book) ||
                      null
                    }
                    onChange={(_, newValue) => {
                      handleDetailChange(index, "bookId", newValue?._id || "");
                      handleDetailChange(index, "book", newValue);
                    }}
                    filterOptions={(x) => x}
                    loading={loadingBooks}
                    onInputChange={(_, newInputValue, reason) => {
                      if (reason === "input") setBookSearch(newInputValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Sản phẩm"
                        fullWidth
                        error={!!errors[`orderDetails.${index}.bookId`]}
                        helperText={errors[`orderDetails.${index}.bookId`]}
                        placeholder="Tìm kiếm sản phẩm..."
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {loadingBooks ? (
                                <CircularProgress color="inherit" size={20} />
                              ) : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option._id === value._id
                    }
                  />{" "}
                </Grid>
                <Grid size={2}>
                  <TextField
                    label="Số lượng"
                    type="number"
                    disabled={!canEditItems}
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
                    disabled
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
                    disabled={!canEditItems}
                  >
                    <Delete />
                  </IconButton>
                </Grid>
              </Grid>
            ))}

            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Tổng tiền hàng (Chưa giảm giá):{" "}
              {subTotalCalculated.toLocaleString()} VNĐ
            </Typography>

            {editData?.totalAmount && (
              <Typography variant="subtitle1" color="error" sx={{ mt: 1 }}>
                Tổng thanh toán cuối cùng (Đã lưu):{" "}
                {editData.totalAmount.toLocaleString()} VNĐ
              </Typography>
            )}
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
