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
  Stack,
  Divider,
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
import { DateTimePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";
import { accountVoucherService } from "../../../../../services/accountVoucherService";
import { addressService } from "../../../../../services/addressService";
import type { ShippingMethod } from "../../../../../types/ShippingMethod";
import { shippingMethodService } from "../../../../../services/shippingMethodService";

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
    paymentMethod: "CASH" | "BANK_TRANSFER";
    shippingAddress: string;
    orderDetails: OrderDetail[];
    accountVoucherId: string | null;
    receiverName: string;
    receiverPhone: string;
    shippingMethodId: string;
    note: string;
  }>({
    accountId: "",
    orderDate: new Date().toISOString(),
    status: "PENDING",
    paymentMethod: "CASH",
    shippingAddress: "",
    orderDetails: [],
    accountVoucherId: null,
    receiverName: "",
    receiverPhone: "",
    shippingMethodId: "",
    note: "",
  });

  const [users, setUsers] = useState<Account[]>([]);
  const [shippingAddresses, setShippingAddresses] = useState<any[]>([]);
  const [userVouchers, setUserVouchers] = useState<AccountVoucher[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);

  const [shippingFee, setShippingFee] = useState(0);
  const { user: currentUser } = useAuth(); // lấy user hiện tại
  const { can } = usePermissions(currentUser ?? undefined);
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
    if (!formData.shippingAddress?.trim())
      errs.shippingAddress = "Thiếu địa chỉ giao hàng";
    if (!formData.receiverName?.trim())
      errs.receiverName = "Thiếu tên người nhận";
    if (!formData.receiverPhone?.trim())
      errs.receiverPhone = "Thiếu số điện thoại nhận";

    // ----- Giới hạn ký tự -----
    if (formData.shippingAddress?.length > 400)
      errs.shippingAddress = "Không được vượt quá 400 ký tự";
    if (formData.note?.length > 400)
      errs.note = "Không được vượt quá 400 ký tự";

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

  useEffect(() => {
    if (!open) return;
    const fetchShipping = async () => {
      try {
        // Lấy danh sách Active để chọn
        const res = await shippingMethodService.getAll(0, 20, true);
        setShippingMethods(res.data);
      } catch (e) {
        console.error(e);
      }
    };
    fetchShipping();
  }, [open]);

  useEffect(() => {
    if (!formData.accountId) {
      setShippingAddresses([]);
      return;
    }
    const fetchAddresses = async () => {
      try {
        // Lấy địa chỉ của user đang chọn
        const res = await addressService.getAll({
          accountId: formData.accountId,
        });
        if (res.success) setShippingAddresses(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchAddresses();
  }, [formData.accountId]);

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
        status: "PENDING",
        paymentMethod: "CASH",
        shippingAddress: "",
        orderDetails: [],
        accountVoucherId: null,
        receiverName: "",
        receiverPhone: "",
        shippingMethodId: "",
        note: "",
      });
      return;
    }

    if (users.length === 0) return;

    setFormData({
      accountId:
        typeof editData.accountId === "object"
          ? editData.accountId?._id || ""
          : editData.accountId || "",

      receiverName: editData.receiverName || "",
      receiverPhone: editData.receiverPhone || "",

      orderDate: editData.orderDate || new Date().toISOString(),
      status: editData.status || "PENDING",
      paymentMethod: editData.paymentMethod || "CASH",
      shippingAddress: editData.shippingAddress || "",
      shippingMethodId: editData.shippingMethodId
        ? typeof editData.shippingMethodId === "object"
          ? editData.shippingMethodId._id
          : editData.shippingMethodId
        : "",

      orderDetails:
        editData?.orderDetails?.map((d) => ({
          _id: d._id,
          orderId: d.orderId,
          bookId: d.bookId,
          quantity: d.quantity,
          price: d.price,
          book: d.book,
          productTitle: d.productTitle || (d.book as any)?.title || "",
          productImage: d.productImage || (d.book as any)?.coverImageUrl || "",
        })) || [],

      accountVoucherId: null,
      note: editData.note || "",
    });
  }, [editData, users]);

  const handleRemoveDetail = (detail: OrderDetail) => {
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

      // Tự động cập nhật giá và thông tin snapshot khi chọn sách
      if (field === "bookId") {
        const selectedBook = books.find((b) => b._id === value);
        if (selectedBook) {
          details[index].price = selectedBook.price;
          // --- CẬP NHẬT SNAPSHOT Ở FRONTEND ---
          details[index].productTitle = selectedBook.title;
          details[index].productImage = selectedBook.coverImageUrl;
          // ------------------------------------
        }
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
          productTitle: "",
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
      const orderId = editData?._id;

      const payload: any = {
        accountId: formData.accountId,
        orderDate: formData.orderDate,
        shippingAddress: formData.shippingAddress,
        paymentMethod: formData.paymentMethod,
        receiverName: formData.receiverName,
        receiverPhone: formData.receiverPhone,
        orderDetails: formData.orderDetails.map((d) => ({
          // Nếu là item cũ (có _id) thì giữ nguyên, item mới (id='new-...') thì để undefined
          _id: d._id?.startsWith("new-") ? undefined : d._id,
          bookId: d.bookId,
          quantity: d.quantity,
          price: d.price,
        })),
        fromCart: false,
        shippingMethodId: formData.shippingMethodId,
        note: formData.note,
        totalAmount: estimatedTotal,
        subTotal: subTotalCalculated,
        discountAmount: estimatedDiscount,
        shippingFee: effectiveShippingFee,
      };

      if (orderId) {
        // --- CHẾ ĐỘ UPDATE ---
        // Chỉ cần gọi update 1 lần duy nhất.
        // Backend sẽ tự động xóa những item không có trong payload.orderDetails
        await orderService.update(orderId, payload);

        // --- ĐÃ XÓA ĐOẠN LOOP xoa orderDetailService ---
      } else {
        // --- CHẾ ĐỘ CREATE ---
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

  const selectedAccountVoucher = userVouchers.find(
    (v) => v._id === formData.accountVoucherId
  );

  // Lấy thông tin rule của voucher (nếu có)
  // Lưu ý: Tùy backend trả về field là 'voucher' hay 'voucherId' mà bạn chỉnh lại cho khớp
  const voucherRule =
    (selectedAccountVoucher as any)?.voucher ||
    (selectedAccountVoucher as any)?.voucherId;

  let estimatedDiscount = 0;

  if (voucherRule && subTotalCalculated >= (voucherRule.minOrderAmount || 0)) {
    if (voucherRule.discountType === "PERCENTAGE") {
      estimatedDiscount =
        (subTotalCalculated * voucherRule.discountValue) / 100;
      // Nếu có giới hạn giảm tối đa
      if (
        voucherRule.maxDiscount &&
        estimatedDiscount > voucherRule.maxDiscount
      ) {
        estimatedDiscount = voucherRule.maxDiscount;
      }
    } else {
      // FIXED_AMOUNT
      estimatedDiscount = voucherRule.discountValue;
    }
  }

  // Đảm bảo không giảm quá tiền hàng
  if (estimatedDiscount > subTotalCalculated) {
    estimatedDiscount = subTotalCalculated;
  }

  // Logic Freeship đồng bộ với Backend
  const effectiveShippingFee = subTotalCalculated >= 500000 ? 0 : shippingFee;

  const estimatedTotal =
    subTotalCalculated - estimatedDiscount + effectiveShippingFee;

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

                { value: "BANK_TRANSFER", label: "Chuyển khoản ngân hàng" },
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
              label="Phương thức vận chuyển"
              fullWidth
              value={formData.shippingMethodId}
              onChange={(e) => {
                const selectedId = e.target.value;
                const method = shippingMethods.find(
                  (s) => s._id === selectedId
                );

                setFormData((prev) => ({
                  ...prev,
                  shippingMethodId: selectedId,
                }));

                // Cập nhật phí ship để tính tổng tiền
                if (method) setShippingFee(method.price);
                else setShippingFee(0);
              }}
            >
              {shippingMethods.map((option) => (
                <MenuItem key={option._id} value={option._id}>
                  {option.name} - {option.price.toLocaleString()}đ
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* --- THÊM Ô NHẬP GHI CHÚ --- */}
          <Grid size={12}>
            <TextField
              label="Ghi chú đơn hàng"
              name="note"
              value={formData.note}
              onChange={handleChange}
              fullWidth
              multiline
              rows={2}
              placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
              error={!!errors.not}
              helperText={errors.note}
            />
          </Grid>

          <Grid size={12}>
            <Autocomplete
              options={shippingAddresses}
              getOptionLabel={(option) =>
                typeof option === "string"
                  ? option
                  : `${option.address} - ${option.recipientName} (${option.phone})`
              }
              value={
                shippingAddresses.find(
                  (a) => a.address === formData.shippingAddress
                ) || null
              }
              onChange={(_, newValue: any) => {
                if (newValue && typeof newValue === "object") {
                  setFormData((prev) => ({
                    ...prev,
                    shippingAddress: newValue.address,
                    receiverName: newValue.recipientName,
                    receiverPhone: newValue.phone,
                  }));
                  setErrors((prev: any) => ({
                    ...prev,
                    shippingAddress: "",
                    receiverName: "",
                    receiverPhone: "",
                  }));
                } else {
                  // Khi clear selection
                  setFormData((prev) => ({
                    ...prev,
                    shippingAddress: "",
                    receiverName: "",
                    receiverPhone: "",
                  }));
                }
              }}
              disabled={!canEditItems || !formData.accountId}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Địa chỉ giao hàng (Chọn từ danh sách)"
                  required
                  error={!!errors.shippingAddress}
                  helperText={
                    !formData.accountId
                      ? "Vui lòng chọn khách hàng trước"
                      : errors.shippingAddress
                  }
                />
              )}
            />
          </Grid>

          {/* Hai ô này sẽ tự động nhảy dữ liệu khi chọn địa chỉ ở trên */}
          <Grid size={6}>
            <TextField
              label="Tên người nhận"
              name="receiverName"
              value={formData.receiverName}
              onChange={handleChange}
              fullWidth
              required // Đánh dấu sao đỏ
              error={!!errors.receiverName}
              helperText={errors.receiverName}
              disabled={true}
            />
          </Grid>
          <Grid size={6}>
            <TextField
              label="SĐT người nhận"
              name="receiverPhone"
              value={formData.receiverPhone}
              onChange={handleChange}
              fullWidth
              required // Đánh dấu sao đỏ
              error={!!errors.receiverPhone}
              helperText={errors.receiverPhone}
              disabled={true}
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
                key={detail._id || index}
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

            {/* --- PHẦN HIỂN THỊ TỔNG TIỀN --- */}
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: "#f9f9f9",
                borderRadius: 1,
                border: "1px dashed #ccc",
              }}
            >
              <Stack direction="row" justifyContent="space-between">
                <Typography variant="body2">Tạm tính:</Typography>
                <Typography variant="body2" fontWeight="bold">
                  {subTotalCalculated.toLocaleString()} đ
                </Typography>
              </Stack>

              {estimatedDiscount > 0 && (
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{ mt: 1, color: "success.main" }}
                >
                  <Typography variant="body2">
                    Voucher ({voucherRule?.code}):
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    -{estimatedDiscount.toLocaleString()} đ
                  </Typography>
                </Stack>
              )}

              {/* --- HIỂN THỊ PHÍ SHIP --- */}
              <Stack
                direction="row"
                justifyContent="space-between"
                sx={{ mt: 1, color: "text.secondary" }}
              >
                <Typography variant="body2">Phí vận chuyển:</Typography>
                <Typography
                  variant="body2"
                  fontWeight="bold"
                  sx={{
                    color:
                      subTotalCalculated >= 500000 ? "success.main" : "inherit",
                  }}
                >
                  {subTotalCalculated >= 500000 ? (
                    <Box
                      component="span"
                      sx={{
                        textDecoration: "line-through",
                        mr: 1,
                        color: "grey.500",
                      }}
                    >
                      {shippingFee.toLocaleString()} đ
                    </Box>
                  ) : null}
                  {subTotalCalculated >= 500000
                    ? "MIỄN PHÍ"
                    : `+${shippingFee.toLocaleString()} đ`}
                </Typography>
              </Stack>

              <Divider sx={{ my: 1 }} />

              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
              >
                <Typography variant="subtitle1" fontWeight="bold">
                  Khách phải trả:
                </Typography>
                <Typography variant="h6" color="primary" fontWeight="bold">
                  {estimatedTotal.toLocaleString()} đ
                </Typography>
              </Stack>

              {/* Nếu đang edit và giá trị lưu trong DB khác giá trị tính toán hiện tại */}
              {editData?.totalAmount &&
                editData.totalAmount !== estimatedTotal && (
                  <Typography
                    variant="caption"
                    color="error"
                    display="block"
                    sx={{ mt: 1, textAlign: "right" }}
                  >
                    *Lưu ý: Giá trị cũ trong DB là{" "}
                    {editData.totalAmount.toLocaleString()} đ
                  </Typography>
                )}
            </Box>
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
