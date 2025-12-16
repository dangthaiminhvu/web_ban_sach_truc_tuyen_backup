import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Divider,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  CircularProgress,
  Alert,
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

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [province, setProvince] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("home");
  const [paymentMethod, setPaymentMethod] = useState<
    "CASH" | "CREDIT_CARD" | "BANK_TRANSFER"
  >("CASH");
  const [orderNotes, setOrderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cart items state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  // Tạo order tạm từ cart items để hiển thị
  const [tempOrder, setTempOrder] = useState<Order | null>(null);

  // Lấy cart items từ API
  useEffect(() => {
    const fetchCartItems = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Lấy cart items của user hiện tại
        const response = await cartItemService.getByAccount(user._id);

        if (response.success) {
          setCartItems(response.data);
        } else {
          setError("Không thể tải giỏ hàng");
        }
      } catch (err: any) {
        console.error("Lỗi khi tải giỏ hàng:", err);
        setError(
          "Không thể tải giỏ hàng: " +
            (err.response?.data?.message || err.message)
        );
      } finally {
        setLoading(false);
        setHasFetched(true);
      }
    };

    fetchCartItems();
  }, [user]);

  // Tự động chuyển về trang /cart nếu không có sản phẩm (chỉ sau khi đã fetch xong)
  useEffect(() => {
    if (hasFetched && !loading && cartItems.length === 0 && user) {
      navigate("/cart");
    }
  }, [hasFetched, loading, cartItems.length, user, navigate]);

  // Tính phí vận chuyển (dùng chung với OrderSummary)
  const calculateShippingFee = (method: string): number => {
    switch (method) {
      case "home":
        return 15000;
      case "express":
        return 30000;
      case "store":
        return 0;
      default:
        return 0;
    }
  };

  // Tính tổng tiền hàng
  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const convertCartItemsToOrderDetails = (): OrderDetail[] => {
    return cartItems
      .filter((item) => {
        // Lọc các item hợp lệ có bookId
        if (!item || !item.bookId) return false;

        // Kiểm tra bookId có hợp lệ không
        if (typeof item.bookId === "string") return true;
        if (typeof item.bookId === "object" && item.bookId !== null) {
          return !!(item.bookId as any)._id || !!(item.bookId as any).id;
        }
        return false;
      })
      .map((item) => {
        // Xử lý bookId an toàn
        let bookId: string;
        let book: any = undefined;

        if (typeof item.bookId === "string") {
          bookId = item.bookId;
        } else if (item.bookId && typeof item.bookId === "object") {
          // Nếu bookId là object (đã populate)
          bookId = (item.bookId as any)._id || (item.bookId as any).id || "";
          book = item.bookId;
        } else {
          // Fallback: thử lấy từ item.book nếu có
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

        // Chỉ thêm _id và book nếu có
        if (item._id) {
          orderDetail._id = item._id;
        }
        if (book) {
          orderDetail.book = book;
        }

        return orderDetail;
      })
      .filter((item) => !!item.bookId); // Loại bỏ các item không có bookId hợp lệ
  };

  // Lấy và điền địa chỉ mặc định
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      if (!user) return;

      try {
        // Lấy danh sách địa chỉ
        const response = await addressService.getAll();

        if (response.success && response.data.length > 0) {
          // Tìm địa chỉ mặc định hoặc lấy địa chỉ đầu tiên
          const defaultAddress =
            response.data.find((addr) => addr.isDefault) || response.data[0];

          if (defaultAddress) {
            setFullName(defaultAddress.recipientName);
            setPhone(defaultAddress.phone);

            // Parse địa chỉ: địa chỉ trước dấu phẩy vào streetAddress, phần sau dấu phẩy vào province
            const firstCommaIndex = defaultAddress.address.indexOf(",");
            if (firstCommaIndex !== -1) {
              // Có dấu phẩy: chia thành hai phần
              setStreetAddress(
                defaultAddress.address.substring(0, firstCommaIndex).trim()
              );
              setProvince(
                defaultAddress.address.substring(firstCommaIndex + 1).trim()
              );
            } else {
              // Không có dấu phẩy chỉ set địa chỉ
              setStreetAddress(defaultAddress.address);
              setProvince("");
            }
          }
        } else {
          // Không có địa chỉ nào, user tự điền
          setFullName(
            `${user.firstName || ""} ${user.lastName || ""}`.trim() || ""
          );
          setPhone(user.phone || "");
          setStreetAddress(user.address || "");
        }
      } catch (err) {
        console.error("Lỗi khi lấy địa chỉ mặc định:", err);
        // Fallback: user tự điền nếu có lỗi
        setFullName(
          `${user.firstName || ""} ${user.lastName || ""}`.trim() || ""
        );
        setPhone(user.phone || "");
        setStreetAddress(user.address || "");
      }
    };

    fetchDefaultAddress();
  }, [user]);

  // Tính toán order tạm từ cart items để hiển thị, sẽ thay bằng backend tính toán sau
  useEffect(() => {
    if (cartItems.length > 0 && user) {
      const subtotal = calculateSubtotal();
      const shippingFee = calculateShippingFee(deliveryMethod);
      const totalAmount = subtotal + shippingFee;

      setTempOrder({
        _id: "temp",
        accountId: user._id,
        receiverName: fullName || user.username || "",
        receiverPhone: phone || "",
        orderDate: new Date().toISOString(),
        subTotal: subtotal,
        discountAmount: 0,
        totalAmount,
        status: "PENDING",
        shippingAddress: "",
        paymentMethod: "CASH",
        orderDetails: convertCartItemsToOrderDetails(),
      });
    } else if (!loading) {
      setTempOrder(null);
    }
  }, [user, fullName, cartItems, loading, deliveryMethod]);

  const handlePlaceOrder = async () => {
    // Validation
    if (!fullName.trim()) {
      alert("Vui lòng nhập họ và tên");
      return;
    }
    if (!phone.trim()) {
      alert("Vui lòng nhập số điện thoại");
      return;
    }
    if (!streetAddress.trim()) {
      alert("Vui lòng nhập địa chỉ");
      return;
    }
    if (!province.trim()) {
      alert("Vui lòng nhập tỉnh/thành phố");
      return;
    }
    if (!user) return;
    if (!tempOrder) {
      alert("Vui lòng đợi giỏ hàng tải xong");
      return;
    }

    const shippingAddress = `${streetAddress}, ${province}, Vietnam`;
    // Sử dụng totalAmount từ tempOrder thay vì tính lại
    const totalAmount = tempOrder.totalAmount;

    setIsSubmitting(true);
    try {
      const orderData = {
        accountId: user._id,
        totalAmount, // <-- Cẩn thận: Backend sẽ tính lại, nhưng gửi lên cũng được (để tham khảo)
        status: "PENDING" as const,
        paymentMethod,
        shippingAddress, // Đã gộp street + province

        receiverName: fullName.trim(),
        receiverPhone: phone.trim(),

        orderDetails: convertCartItemsToOrderDetails().map((d) => ({
          bookId: typeof d.bookId === "object" ? d.bookId._id : d.bookId,
          quantity: d.quantity,
          // price: d.price // Backend sẽ tự lấy giá bìa,
        })),
        fromCart: true, // Đánh dấu là đặt từ giỏ hàng để backend xóa giỏ
      };

      const response = await orderService.create(orderData);
      if (response.success) {
        // Xóa cart items khỏi state (backend đã xóa trong database)
        setCartItems([]);
        alert("Đặt hàng thành công!");
        navigate(`/order/${response.data._id}`);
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

  const handleVoucherApply = (voucherCode: string) => {
    // TODO: Xử lý áp dụng mã giảm giá
    console.log("Áp dụng mã giảm giá:", voucherCode);
    alert(`Tính năng đang được phát triển`);
  };

  if (!user) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            Vui lòng đăng nhập để thanh toán
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate("/login")}
            sx={{ mt: 2 }}
          >
            Đăng nhập
          </Button>
        </Paper>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={3}>
        {/* Cột trái - Form thông tin */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* Tài khoản */}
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
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.username}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {user.email || "Chưa có email"}
                  </Typography>
                </Box>
              </Box>
            </Paper>

            {/* Thông tin giao hàng */}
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
                  label="Nhập số điện thoại"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  fullWidth
                  size="small"
                  required
                />
                <TextField
                  label="Quốc gia"
                  value="Vietnam"
                  fullWidth
                  size="small"
                  disabled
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
                  label="Tỉnh/TP, Quận/Huyện, Phường/Xã"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  fullWidth
                  size="small"
                  required
                  placeholder="Ví dụ: Thị trấn Xuân Mai, Huyện Chương Mỹ, Hà Nội"
                />
              </Box>
            </Paper>

            {/* Phương thức giao hàng */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Phương thức giao hàng
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <FormControl>
                <RadioGroup
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                  sx={{ gap: 1 }}
                >
                  <FormControlLabel
                    value="home"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Giao hàng tận nơi
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {calculateShippingFee("home").toLocaleString()}₫
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="express"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Giao hỏa tốc
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {calculateShippingFee("express").toLocaleString()}₫
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="store"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Nhận tại cửa hàng
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Miễn phí
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>

              <Divider sx={{ mt: 2, mb: 3.5 }} />

              <TextField
                label="Ghi chú đơn hàng"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                fullWidth
                multiline
                rows={3}
                size="small"
                placeholder="Ghi chú cho đơn hàng (tùy chọn)"
              />
            </Paper>

            {/* Phương thức thanh toán */}
            <Paper sx={{ p: 3, borderRadius: "8px" }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Phương thức thanh toán
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <FormControl>
                <RadioGroup
                  value={paymentMethod}
                  onChange={(e) =>
                    setPaymentMethod(
                      e.target.value as "CASH" | "CREDIT_CARD" | "BANK_TRANSFER"
                    )
                  }
                >
                  <FormControlLabel
                    value="CASH"
                    control={<Radio />}
                    label={
                      <Box>
                        <Typography variant="body1" sx={{ fontWeight: 600 }}>
                          Thanh toán khi giao hàng (COD)
                        </Typography>
                      </Box>
                    }
                  />
                  <FormControlLabel
                    value="BANK_TRANSFER"
                    control={<Radio />}
                    label={
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        Chuyển khoản qua ngân hàng
                      </Typography>
                    }
                  />
                  <FormControlLabel
                    value="CREDIT_CARD"
                    control={<Radio />}
                    label={
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        Chuyển khoản qua QR
                      </Typography>
                    }
                  />
                </RadioGroup>
              </FormControl>
            </Paper>

            {/* Hóa đơn điện tử */}
            <Paper
              sx={{
                p: 3,
                borderRadius: "8px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Hóa đơn điện tử
              </Typography>

              <Button
                variant="text"
                size="small"
                sx={{ textTransform: "none" }}
                onClick={() => {
                  alert("Chức năng xuất hóa đơn đang được phát triển");
                }}
              >
                Yêu cầu xuất &gt;
              </Button>
            </Paper>
          </Box>
        </Grid>

        {/* Cột phải - Giỏ hàng và Tóm tắt */}
        <Grid size={{ xs: 12, md: 4 }}>
          {tempOrder && (
            <OrderSummary
              order={tempOrder}
              deliveryMethod={deliveryMethod}
              showVoucher={true}
              showPlaceOrderButton={true}
              onPlaceOrder={handlePlaceOrder}
              onVoucherApply={handleVoucherApply}
              isSubmitting={isSubmitting}
            />
          )}
        </Grid>
      </Grid>
    </Container>
  );
}
