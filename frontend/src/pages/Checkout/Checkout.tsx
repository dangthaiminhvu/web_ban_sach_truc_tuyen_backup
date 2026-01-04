import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  TextField,
  Paper,
  Grid,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  CircularProgress,
  Alert,
  MenuItem,
} from "@mui/material";
import { User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import OrderSummary from "../../components/common/OrderSummary/OrderSummary";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import { orderService } from "../../services/orderService";
import { cartItemService } from "../../services/cartItemService";
import { addressService } from "../../services/addressService";
import type { Order } from "../../types/Order";
import type { OrderDetail } from "../../types/OrderDetail";
import type { CartItem } from "../../types/CartItem";
import type { ShippingMethod } from "../../types/ShippingMethod";
import type { AccountVoucher } from "../../types/AccountVoucher";
import { shippingMethodService } from "../../services/shippingMethodService";
import { accountVoucherService } from "../../services/accountVoucherService";
import type { Address } from "../../types/Address";

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [province, setProvince] = useState("");

  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [selectedShippingId, setSelectedShippingId] = useState("");
  const [shippingFee, setShippingFee] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "BANK_TRANSFER">(
    "CASH"
  );

  const [orderNotes, setOrderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);

  // Voucher state
  const [userVouchers, setUserVouchers] = useState<AccountVoucher[]>([]);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(
    null
  );
  const [discountAmount, setDiscountAmount] = useState(0);

  // Cart items state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const [tempOrder, setTempOrder] = useState<Order | null>(null);

  // 1. Lấy giỏ hàng
  useEffect(() => {
    const fetchCartItems = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const response = await cartItemService.getByAccount(user._id);
        // 1. Lấy danh sách Shipping Methods Active
        const shipRes = await shippingMethodService.getAll(0, 100, true);
        setShippingMethods(shipRes.data);
        if (shipRes.data.length > 0) {
          setSelectedShippingId(shipRes.data[0]._id);
          setShippingFee(shipRes.data[0].price);
        }

        // 2. Lấy danh sách Voucher khả dụng của User
        const voucherRes = await accountVoucherService.get(0, 100, {
          accountId: user._id,
          isUsedUp: false,
        });
        setUserVouchers(voucherRes.data || []);
        if (response.success) {
          setCartItems(response.data);
        } else {
          setError("Không thể tải giỏ hàng");
        }
      } catch (err: any) {
        console.error("Lỗi khi tải giỏ hàng:", err);
        setError("Không thể tải giỏ hàng");
      } finally {
        setLoading(false);
        setHasFetched(true);
      }
    };
    fetchCartItems();
  }, [user]);

  // 2. Redirect nếu giỏ hàng rỗng
  useEffect(() => {
    // Thêm điều kiện !isOrderSuccess
    if (
      hasFetched &&
      !loading &&
      cartItems.length === 0 &&
      user &&
      !isOrderSuccess
    ) {
      navigate("/cart");
    }
  }, [hasFetched, loading, cartItems.length, user, navigate, isOrderSuccess]);

  // 3. Lấy địa chỉ mặc định
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      if (!user) return;
      try {
        const response = await addressService.getAll({ accountId: user._id });
        if (response.success && response.data.length > 0) {
          const defaultAddress =
            response.data.find((addr) => addr.isDefault) || response.data[0];
          if (defaultAddress) {
            setFullName(defaultAddress.recipientName);
            setPhone(defaultAddress.phone);
            const firstCommaIndex = defaultAddress.address.indexOf(",");
            if (firstCommaIndex !== -1) {
              setStreetAddress(
                defaultAddress.address.substring(0, firstCommaIndex).trim()
              );
              setProvince(
                defaultAddress.address.substring(firstCommaIndex + 1).trim()
              );
            } else {
              setStreetAddress(defaultAddress.address);
              setProvince("");
            }
          }
        } else {
          // Fallback user info
          setFullName(
            `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
              user.username ||
              ""
          );
          setPhone(user.phone || "");
          setStreetAddress(
            user.addresses
              ?.find((i: Address) => i.isDefault)
              ?.address.split(",")[0] || ""
          );
        }
      } catch (err) {
        // Fallback user info nếu lỗi API
        setFullName(
          `${user.firstName || ""} ${user.lastName || ""}`.trim() || ""
        );
        setPhone(user.phone || "");
      }
    };
    fetchDefaultAddress();
  }, [user]);

  // Helper tính tổng tiền hàng (Subtotal)
  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  // 4. Tính toán Discount và TempOrder
  useEffect(() => {
    if (cartItems.length > 0 && user) {
      const subtotal = calculateSubtotal();

      // --- Logic Tính Voucher Mới ---
      let discount = 0;
      // Tìm voucher trong danh sách userVouchers dựa trên ID đã chọn từ Dropdown
      const selectedAccountVoucher = userVouchers.find(
        (v) => v._id === selectedVoucherId
      );

      if (selectedAccountVoucher) {
        // Lấy rule từ populate
        const voucherRule =
          (selectedAccountVoucher as any).voucher ||
          (selectedAccountVoucher as any).voucherId;

        if (voucherRule && subtotal >= (voucherRule.minOrderAmount || 0)) {
          if (voucherRule.discountType === "PERCENTAGE") {
            discount = (subtotal * voucherRule.discountValue) / 100;

            discount = Math.round(discount);

            if (voucherRule.maxDiscount && discount > voucherRule.maxDiscount) {
              discount = voucherRule.maxDiscount;
            }
          } else {
            discount = voucherRule.discountValue;
          }
        }
        if (discount > subtotal) discount = subtotal;
      }
      setDiscountAmount(discount);

      // Tính tổng: Subtotal - Discount + Ship (Ship lấy từ State đã set khi chọn radio)
      const totalAmount = Math.max(0, subtotal - discount + shippingFee);

      setTempOrder({
        _id: "temp",
        accountId: user._id,
        receiverName: fullName,
        receiverPhone: phone,
        orderDate: new Date().toISOString(),
        subTotal: subtotal,
        discountAmount: discount,
        shippingFee: shippingFee, // <--- Quan trọng
        shippingMethodId: selectedShippingId, // <--- Quan trọng
        totalAmount: totalAmount,
        status: "PENDING",
        shippingAddress: `${streetAddress}, ${province}`,
        paymentMethod: paymentMethod,
        orderDetails: convertCartItemsToOrderDetails(),
        // Chỉ để hiển thị mã
        voucherId: selectedAccountVoucher
          ? (selectedAccountVoucher as any).voucher?.code ||
            (selectedAccountVoucher as any).voucherId?.code
          : undefined,
      });
    } else if (!loading) {
      setTempOrder(null);
    }
  }, [
    cartItems,
    shippingFee,
    selectedVoucherId,
    user,
    fullName,
    phone,
    streetAddress,
    province,
    paymentMethod,
    userVouchers,
    selectedShippingId,
  ]);

  // Helper chuyển đổi CartItem -> OrderDetail
  const convertCartItemsToOrderDetails = (): OrderDetail[] => {
    return cartItems
      .filter((item) => {
        if (!item || !item.bookId) return false;
        if (typeof item.bookId === "string") return true;
        if (typeof item.bookId === "object" && item.bookId !== null) {
          return !!(item.bookId as any)._id || !!(item.bookId as any).id;
        }
        return false;
      })
      .map((item) => {
        let bookId: string;
        let book: any = undefined;

        if (typeof item.bookId === "string") {
          bookId = item.bookId;
        } else if (item.bookId && typeof item.bookId === "object") {
          bookId = (item.bookId as any)._id || (item.bookId as any).id || "";
          book = item.bookId;
        } else {
          bookId = (item.book as any)?._id || "";
          book = item.book;
        }

        const orderDetail: OrderDetail = {
          bookId,
          quantity: item.quantity,
          price: item.price,
          productTitle: book?.title || "Sản phẩm",
          productImage: book?.coverImageUrl || "",
        };
        if (item._id) orderDetail._id = item._id;
        if (book) orderDetail.book = book;
        return orderDetail;
      })
      .filter((item) => !!item.bookId);
  };

  // Xử lý ĐẶT HÀNG
  const handlePlaceOrder = async () => {
    if (!fullName.trim()) return alert("Vui lòng nhập họ và tên");
    if (!phone.trim()) return alert("Vui lòng nhập số điện thoại");
    if (!streetAddress.trim()) return alert("Vui lòng nhập địa chỉ");
    if (!province.trim()) return alert("Vui lòng nhập tỉnh/thành phố");
    if (!user || !tempOrder) return alert("Vui lòng đợi giỏ hàng tải xong");

    setIsSubmitting(true);
    try {
      const orderData = {
        accountId: user._id,
        status: "PENDING", // Lưu ý: Backend TS có thể yêu cầu status khớp chính xác type union
        paymentMethod,
        shippingAddress: `${streetAddress}, ${province}, Vietnam`,
        receiverName: fullName.trim(),
        receiverPhone: phone.trim(),

        subTotal: tempOrder.subTotal,
        discountAmount: discountAmount, // hoặc tempOrder.discountAmount
        totalAmount: tempOrder.totalAmount,

        note: orderNotes,
        accountVoucherId: selectedVoucherId,
        shippingMethodId: selectedShippingId,

        fromCart: true,

        orderDetails: convertCartItemsToOrderDetails().map((d) => ({
          bookId: typeof d.bookId === "object" ? d.bookId._id : d.bookId,
          quantity: d.quantity,
          price: d.price,
        })),
      };

      const response = await orderService.create(orderData);

      if (response.success) {
        setIsOrderSuccess(true);
        setCartItems([]); // Xóa giỏ hàng local
        alert("Đặt hàng thành công!");

        // Điều hướng đến trang danh sách đơn hàng (Orders.tsx)
        // Mình sẽ dùng query params để báo cho trang Orders biết vừa có đơn mới
        if (response.data && response.data._id) {
          navigate(`/orders/${response.data._id}`);
        } else {
          navigate("/orders");
        }
      } else {
        alert(
          "Đặt hàng thất bại: " + (response.message || "Lỗi không xác định")
        );
      }
    } catch (error: any) {
      console.error("Lỗi khi đặt hàng:", error);
      alert(
        "Đặt hàng thất bại: " + (error.response?.data?.message || error.message)
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user)
    return (
      <Container>
        <Paper sx={{ p: 4, textAlign: "center" }}>Vui lòng đăng nhập</Paper>
      </Container>
    );
  if (loading)
    return (
      <Container>
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  if (error)
    return (
      <Container>
        <Alert severity="error">{error}</Alert>
      </Container>
    );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        {/* Cột trái - Form thông tin */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* 1. Tài khoản */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  TÀI KHOẢN
                </Typography>
                <LogoutButton variant="link" />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <User size={20} color="#757575" />
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {user.firstName
                      ? `${user.firstName} ${user.lastName}`
                      : user.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user.email}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* 2. Thông tin giao hàng */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Thông tin giao hàng
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <TextField
                  label="Họ và tên"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  fullWidth
                  size="small"
                  required
                />
                <TextField
                  label="Số điện thoại"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  fullWidth
                  size="small"
                  required
                />
                <TextField
                  label="Địa chỉ, tên đường"
                  value={streetAddress}
                  onChange={(e) => setStreetAddress(e.target.value)}
                  fullWidth
                  size="small"
                  required
                />
                <TextField
                  label="Tỉnh/TP, Quận/Huyện"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  fullWidth
                  size="small"
                  required
                  placeholder="Ví dụ: Hà Nội"
                />
              </Box>
            </Paper>

            {/* 3. Phương thức vận chuyển (Lấy từ API) */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Phương thức vận chuyển
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* Xử lý khi chọn shipping method */}
              <FormControl component="fieldset">
                <RadioGroup
                  value={selectedShippingId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setSelectedShippingId(id);
                    const method = shippingMethods.find((s) => s._id === id);
                    if (method) setShippingFee(method.price); // Cập nhật phí ship ngay khi chọn
                  }}
                >
                  {shippingMethods.map((method) => (
                    <FormControlLabel
                      key={method._id}
                      value={method._id}
                      control={<Radio />}
                      label={
                        <Box>
                          <Typography fontWeight={500}>
                            {method.name} - {method.price.toLocaleString()}đ
                          </Typography>
                          {method.estimatedDeliveryTime && (
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              ({method.estimatedDeliveryTime})
                            </Typography>
                          )}
                        </Box>
                      }
                      sx={{ mb: 1 }}
                    />
                  ))}
                </RadioGroup>
              </FormControl>

              <TextField
                label="Ghi chú đơn hàng"
                fullWidth
                multiline
                rows={2}
                size="small"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                sx={{ mt: 2 }}
              />
            </Paper>

            {/* 4. Thanh toán & Voucher */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                Thanh toán & Khuyến mãi
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {/* THÊM DROPDOWN CHỌN VOUCHER */}
              <Typography variant="subtitle2" gutterBottom>
                Chọn Voucher của bạn:
              </Typography>
              <TextField
                select
                fullWidth
                size="small"
                value={selectedVoucherId || ""}
                onChange={(e) => setSelectedVoucherId(e.target.value || null)}
                SelectProps={{
                  displayEmpty: true,
                }}
                sx={{ mb: 3 }}
              >
                <MenuItem value="">
                  <Typography color="text.secondary" fontStyle="italic">
                    -- Không sử dụng voucher --
                  </Typography>
                </MenuItem>
                {userVouchers.map((uv) => {
                  const v: any = uv.voucher || uv.voucherId;
                  if (!v) return null;
                  const isDisabled =
                    calculateSubtotal() < (v.minOrderAmount || 0);
                  return (
                    <MenuItem key={uv._id} value={uv._id} disabled={isDisabled}>
                      {v.code} - Giảm {v.discountValue}
                      {v.discountType === "PERCENTAGE" ? "%" : "đ"}
                      {isDisabled &&
                        ` (Đơn tối thiểu ${v.minOrderAmount?.toLocaleString()}đ)`}
                    </MenuItem>
                  );
                })}
              </TextField>

              <Typography variant="subtitle2" gutterBottom>
                Hình thức thanh toán:
              </Typography>

              <RadioGroup
                row
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
              >
                <FormControlLabel
                  value="CASH"
                  control={<Radio />}
                  label="Tiền mặt (COD)"
                />
                <FormControlLabel
                  value="BANK_TRANSFER"
                  control={<Radio />}
                  label="Chuyển khoản (SePay)"
                />
              </RadioGroup>
            </Paper>
          </Box>
        </Grid>

        {/* Cột phải - Summary */}
        <Grid size={{ xs: 12, md: 4 }}>
          {tempOrder && (
            <OrderSummary
              order={tempOrder}
              showVoucher={false}
              showPlaceOrderButton={true}
              onPlaceOrder={handlePlaceOrder}
              isSubmitting={isSubmitting}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}
