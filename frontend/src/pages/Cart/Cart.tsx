import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Container,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Paper,
  CircularProgress,
  IconButton, // [MỚI] Import nút icon
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutline"; // [MỚI] Import icon thùng rác (dùng Outline cho thanh thoát hoặc Delete cho đặc)
import { useNavigate } from "react-router-dom";
import cartNoProductImg from "../../assets/cart_no_product.png";
import testProductImg from "../../assets/test_product.png";
import { cartService } from "../../services/cartService";

const Cart = () => {
  const navigate = useNavigate();

  // State lưu dữ liệu thật
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Hàm tải dữ liệu từ API
  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await cartService.getMe();

      if (res.success && res.data) {
        const rawItems = res.data.items || [];
        const mappedItems = rawItems.map((item: any) => ({
          _id: item._id,
          book: item.book || {},
          quantity: item.quantity,
          price: item.price,
        }));
        setCartItems(mappedItems);
      } else {
        setCartItems([]);
      }
    } catch (error) {
      console.error("Lỗi tải giỏ hàng:", error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  // Hàm cập nhật số lượng
  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (isNaN(newQty) || newQty < 1) return;
    await cartService.updateItem(itemId, { quantity: newQty });
    fetchCart();
  };

  // Hàm xóa
  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    await cartService.deleteItem(itemId);
    fetchCart();
  };

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleContinueShopping = () => {
    navigate("/");
  };

  const handleCheckout = () => {
    navigate("/checkout");
  };

  if (loading) {
    return (
      <Container sx={{ py: 10, display: "flex", justifyContent: "center" }}>
        <CircularProgress color="success" />
      </Container>
    );
  }

  // --- TRƯỜNG HỢP 1: GIỎ HÀNG RỖNG (GIỮ NGUYÊN HTML/CSS) ---
  if (cartItems.length === 0) {
    return (
      <Container
        maxWidth="lg"
        sx={{ py: 4, minHeight: "80vh", backgroundColor: "white" }}
      >
        <Box sx={{ mb: 5 }}>
          <Typography
            variant="h5"
            component="h1"
            sx={{ fontWeight: 500, mb: 1 }}
          >
            Giỏ Hàng
          </Typography>
          <Divider />
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            mt: 3,
          }}
        >
          <Box
            component="img"
            src={cartNoProductImg}
            alt="Giỏ hàng trống"
            sx={{
              width: { xs: "80%", sm: "60%", md: "50%" },
              maxWidth: "600px",
              height: "auto",
              mb: 4,
              objectFit: "contain",
            }}
          />

          <Typography
            variant="body1"
            sx={{
              fontSize: "1.2rem",
              mb: 4,
              color: "#333",
            }}
          >
            Không có sản phẩm nào trong giỏ hàng của bạn
          </Typography>

          <Button
            variant="contained"
            onClick={handleContinueShopping}
            sx={{
              backgroundColor: "#026E36",
              color: "#fff",
              padding: "12px 50px",
              borderRadius: "30px",
              fontWeight: "bold",
              textTransform: "uppercase",
              fontSize: "1rem",
              boxShadow: 2,
              "&:hover": {
                backgroundColor: "#0D4227",
              },
            }}
          >
            TIẾP TỤC MUA HÀNG
          </Button>
        </Box>
      </Container>
    );
  }

  // --- TRƯỜNG HỢP 2: CÓ SẢN PHẨM (GIỮ NGUYÊN HTML/CSS BỐ CỤC) ---
  return (
    <Container
      maxWidth="lg"
      sx={{ py: 4, minHeight: "80vh", backgroundColor: "white" }}
    >
      {/* Bảng danh sách sản phẩm */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid #e0e0e0",
          mb: 4,
          maxHeight: "652px",
          overflowY: "auto",
        }}
      >
        <Table sx={{ minWidth: 650 }} aria-label="shopping cart table">
          <TableHead>
            <TableRow>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Sản phẩm
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Mô tả
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Giá
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Số lượng
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Tổng
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  fontSize: "1rem",
                  backgroundColor: "#f5f5f5",
                  py: 2,
                }}
              >
                Xóa
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {cartItems.map((item) => (
              <TableRow
                key={item._id}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                {/* [THAY ĐỔI 1]: Hiển thị đúng ảnh từ DB (ưu tiên coverImageUrl, fallback coverImage, rồi đến testImg) */}
                <TableCell
                  component="th"
                  scope="row"
                  align="center"
                  sx={{ verticalAlign: "middle", py: 2 }}
                >
                  <Box
                    component="img"
                    src={
                      item.book?.coverImageUrl ||
                      item.book?.coverImage ||
                      testProductImg
                    }
                    alt={item.book?.title}
                    sx={{
                      width: 80,
                      height: "auto",
                      objectFit: "cover",
                      display: "inline-block",
                    }}
                  />
                </TableCell>

                {/* [THAY ĐỔI 2]: Hiển thị đúng Tên sách từ DB */}
                <TableCell
                  align="left"
                  sx={{ maxWidth: 300, verticalAlign: "middle", py: 2 }}
                >
                  <Typography variant="body1">
                    {item.book?.title || "Sản phẩm không xác định"}
                  </Typography>
                </TableCell>

                {/* Cột Giá (Giữ nguyên) */}
                <TableCell
                  align="center"
                  sx={{ verticalAlign: "middle", py: 2 }}
                >
                  {item.price.toLocaleString("vi-VN")}đ
                </TableCell>

                {/* Cột Số lượng (Giữ nguyên) */}
                <TableCell
                  align="center"
                  sx={{ verticalAlign: "middle", py: 2 }}
                >
                  <Box
                    component="input"
                    type="number"
                    value={item.quantity}
                    min={1}
                    onChange={(e) =>
                      handleQuantityChange(
                        item._id,
                        parseInt((e.target as HTMLInputElement).value)
                      )
                    }
                    sx={{
                      width: "50px",
                      padding: "5px",
                      textAlign: "center",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                    }}
                  />
                </TableCell>

                {/* Cột Tổng tiền (Giữ nguyên) */}
                <TableCell
                  align="center"
                  sx={{ verticalAlign: "middle", py: 2 }}
                >
                  {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                </TableCell>

                {/* [THAY ĐỔI 3]: Thay chữ Xóa bằng Icon Thùng rác đỏ */}
                <TableCell
                  align="center"
                  sx={{ verticalAlign: "middle", py: 2 }}
                >
                  <IconButton
                    onClick={() => handleDeleteItem(item._id)}
                    sx={{
                      color: "#d32f2f",
                      "&:hover": { backgroundColor: "#ffebee" },
                    }} // Màu đỏ (#d32f2f)
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* --- Footer (GIỮ NGUYÊN 100% HTML/CSS CỦA BẠN) --- */}
      <Box
        sx={{
          display: "flex",
          gap: 4,
          alignItems: "stretch",
          flexWrap: "wrap",
        }}
      >
        <Box sx={{ flex: 1, minWidth: "300px" }}>
          <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
            Chú thích
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={4}
            placeholder="Ghi chú cho đơn hàng..."
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
              },
            }}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            minWidth: "300px",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="body1" sx={{ mr: 2, fontSize: "1.1rem" }}>
              Tổng
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontWeight: "bold", fontSize: "1.5rem" }}
            >
              {totalAmount.toLocaleString("vi-VN")}đ
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleContinueShopping}
              sx={{
                borderColor: "#026E36",
                color: "#026E36",
                borderRadius: "25px",
                padding: "10px 20px",
                textTransform: "uppercase",
                fontWeight: "bold",
                "&:hover": {
                  borderColor: "#026E36",
                  backgroundColor: "#026E36",
                  color: "#fff",
                },
              }}
            >
              TIẾP TỤC MUA SẮM
            </Button>

            <Button
              variant="contained"
              onClick={handleCheckout}
              sx={{
                backgroundColor: "#026E36",
                color: "#fff",
                borderRadius: "25px",
                padding: "10px 30px",
                textTransform: "uppercase",
                fontWeight: "bold",
                "&:hover": {
                  backgroundColor: "#0D4227",
                },
              }}
            >
              THANH TOÁN
            </Button>
          </Box>
        </Box>
      </Box>
    </Container>
  );
};

export default Cart;
