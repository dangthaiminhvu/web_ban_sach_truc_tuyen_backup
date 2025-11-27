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
} from "@mui/material";
import { User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import OrderSummary from "../../components/common/OrderSummary/OrderSummary";
import LogoutButton from "../../components/common/LogoutButton/LogoutButton";
import { orderService } from "../../services/orderService";
import type { Order } from "../../types/Order";
import type { OrderDetail } from "../../types/OrderDetail";

// Dữ liệu giả lập từ cart (sẽ thay thế bằng API sau)
const mockCartItems: OrderDetail[] = [
  {
    _id: "1",
    orderId: "",
    bookId: "1",
    book: {
      _id: "1",
      title: "Không gia đình nào hoàn hảo - Lucky Blake",
      coverImageUrl: "/test_product.png",
    } as any,
    quantity: 1,
    price: 116000,
  },
  {
    _id: "2",
    orderId: "",
    bookId: "2",
    book: {
      _id: "2",
      title: "Phương pháp giáo dục con của người Do Thái",
      coverImageUrl: "/test_product.png",
    } as any,
    quantity: 1,
    price: 116000,
  },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Form state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("Vietnam");
  const [streetAddress, setStreetAddress] = useState("");
  const [province, setProvince] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("home");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CREDIT_CARD" | "BANK_TRANSFER">("CASH");
  const [orderNotes, setOrderNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tạo order tạm từ cart items để hiển thị
  const [tempOrder, setTempOrder] = useState<Order | null>(null);

  useEffect(() => {
    // Điền thông tin từ user nếu có
    if (user) {
      setFullName(`${user.firstName || ""} ${user.lastName || ""}`.trim() || "");
      setPhone(user.phone || "");
      setCountry("Vietnam");
      setStreetAddress(user.address || "");
    }

    // Tính toán order tạm từ cart items
    const subtotal = mockCartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shippingFee = 15000;
    const totalAmount = subtotal + shippingFee;

    setTempOrder({
      _id: "temp",
      accountId: user?._id || "",
      customer: { id: user?._id || "", name: fullName || user?.username || "" },
      orderDate: new Date().toISOString(),
      totalAmount,
      status: "PENDING",
      shippingAddress: "",
      paymentMethod: "CASH",
      orderDetails: mockCartItems,
    });
  }, [user, fullName]);


  const handlePlaceOrder = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập để đặt hàng");
      navigate("/login");
      return;
    }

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

    const shippingAddress = `${streetAddress}, ${province}, ${country}`;

    setIsSubmitting(true);
    try {
      const subtotal = mockCartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const shippingFee = 15000;
      const totalAmount = subtotal + shippingFee;

      const orderData = {
        accountId: user._id,
        totalAmount,
        status: "PENDING" as const,
        paymentMethod,
        shippingAddress,
        orderDetails: mockCartItems.map((item) => ({
          bookId: item.bookId || item.book?._id || "",
          quantity: item.quantity,
          price: item.price,
        })),
      };

      const response = await orderService.create(orderData);
      if (response.success) {
        alert("Đặt hàng thành công!");
        navigate(`/order/${response.data._id}`);
      } else {
        alert("Đặt hàng thất bại: " + (response.message || "Lỗi không xác định"));
      }
    } catch (error: any) {
      console.error("Lỗi khi đặt hàng:", error);
      alert("Đặt hàng thất bại: " + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVoucherApply = (voucherCode: string) => {
    // TODO: Xử lý áp dụng mã giảm giá
    console.log("Áp dụng mã giảm giá:", voucherCode);
    alert(`Mã giảm giá "${voucherCode}" đang được xử lý`);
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
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  fullWidth
                  size="small"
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
                          15.000₫
                        </Typography>
                      </Box>
                    }
                  />
                </RadioGroup>
              </FormControl>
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
                        {/* <Typography variant="body2" color="text.secondary">
                          Thanh toán bằng tiền mặt khi nhận hàng
                        </Typography> */}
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

            {/* Hóa đơn điện tử */}
            <Paper sx={{ p: 3, borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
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
