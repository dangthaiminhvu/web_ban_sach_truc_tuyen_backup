// KHÔNG CÓ SẢN PHẨM
// import React from "react";
// import { Box, Typography, Button, Container, Divider } from "@mui/material";
// import { useNavigate } from "react-router-dom";
// import cartNoProductImg from "../../assets/cart_no_product.png";

// const Cart = () => {
//   const navigate = useNavigate();

//   const handleContinueShopping = () => {
//     navigate("/");
//   };

//   return (
//     <Container maxWidth="lg" sx={{ py: 4, minHeight: "80vh", backgroundColor: "white" }}>
//       {/* --- Khối 1: Tiêu đề trang --- */}
//       <Box sx={{ mb: 5 }}>
//         <Typography 
//             variant="h5" 
//             component="h1" 
//             sx={{ fontWeight: 500, mb: 1 }}
//         >
//           Giỏ Hàng
//         </Typography>
//         <Divider />
//       </Box>

//       {/* --- Khối 2: Khu vực thông báo trạng thái --- */}
//       <Box
//         sx={{
//           display: "flex",
//           flexDirection: "column",
//           alignItems: "center",
//           justifyContent: "center",
//           textAlign: "center",
//           mt: 3
//         }}
//       >
//         <Box
//           component="img"
//           src={cartNoProductImg}
//           alt="Giỏ hàng trống"
//           sx={{
//             width: { xs: "80%", sm: "60%", md: "50%" }, 
//             maxWidth: "600px", 
//             height: "auto",
//             mb: 4,
//             objectFit: "contain"
//           }}
//         />

//         <Typography 
//             variant="body1" 
//             sx={{ 
//                 fontSize: "1.2rem",
//                 mb: 4, 
//                 color: "#333" 
//             }}
//         >
//           Không có sản phẩm nào trong giỏ hàng của bạn
//         </Typography>

//         <Button
//           variant="contained"
//           onClick={handleContinueShopping}
//           sx={{
//             backgroundColor: "#026E36",
//             color: "#fff",
//             padding: "12px 50px",
//             borderRadius: "30px",
//             fontWeight: "bold",
//             textTransform: "uppercase",
//             fontSize: "1rem",
//             boxShadow: 2,
//             "&:hover": {
//               backgroundColor: "#0D4227",
//             },
//           }}
//         >
//           TIẾP TỤC MUA HÀNG
//         </Button>
//       </Box>
//     </Container>
//   );
// };

// export default Cart;












// CÓ SẢN PHẨM
import React, { useState } from "react";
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
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import cartNoProductImg from "../../assets/cart_no_product.png";
import testProductImg from "../../assets/test_product.png";

const Cart = () => {
  const navigate = useNavigate();

  // --- DỮ LIỆU GIẢ LẬP (6 sản phẩm) ---
  const [cartItems, setCartItems] = useState([
    { id: 1, name: "Sách: Tắt Đèn - Ngô Tất Tố", price: 48000, quantity: 1 },
    { id: 2, name: "Sách: Vũ Trụ Kì Diệu", price: 48000, quantity: 1 },
    { id: 3, name: "Sách: Dế Mèn Phiêu Lưu Ký", price: 50000, quantity: 2 },
    { id: 4, name: "Sách: Đất Rừng Phương Nam", price: 60000, quantity: 1 },
    { id: 5, name: "Sách: Harry Potter và Hòn Đá Phù Thủy", price: 120000, quantity: 1 },
    { id: 6, name: "Sách: Nhà Giả Kim - Paulo Coelho", price: 75000, quantity: 1 },
  ]);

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

  // --- PHẦN 2: TRẠNG THÁI GIỎ HÀNG CÓ SẢN PHẨM ---
  return (
    <Container maxWidth="lg" sx={{ py: 4, minHeight: "80vh", backgroundColor: "white" }}>
      {/* --- Bảng danh sách sản phẩm --- */}
      <TableContainer 
        component={Paper} 
        elevation={0} 
        sx={{ 
          border: "1px solid #e0e0e0", 
          mb: 4,
          maxHeight: "652px", 
          overflowY: "auto"
        }}
      >
        <Table sx={{ minWidth: 650 }} stickyHeader aria-label="shopping cart table">
          <TableHead>
            <TableRow>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Sản phẩm</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Mô tả</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Giá</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Số lượng</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Tổng</TableCell>
              <TableCell align="center" sx={{ fontWeight: "bold", fontSize: "1rem", backgroundColor: "white", py: 2 }}>Xóa</TableCell>
            </TableRow>
          </TableHead>
          
          <TableBody>
            {cartItems.map((item) => (
              <TableRow
                key={item.id}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                {/* Cột Hình ảnh */}
                <TableCell component="th" scope="row" align="center" sx={{ verticalAlign: "middle", py: 2 }}>
                  <Box
                    component="img"
                    src={testProductImg}
                    alt={item.name}
                    sx={{ width: 80, height: "auto", objectFit: "cover", display: "inline-block" }}
                  />
                </TableCell>

                {/* Cột Mô tả */}
                <TableCell align="left" sx={{ maxWidth: 300, verticalAlign: "middle", py: 2 }}>
                  <Typography variant="body1">{item.name}</Typography>
                </TableCell>

                {/* Cột Giá */}
                <TableCell align="center" sx={{ verticalAlign: "middle", py: 2 }}>
                  {item.price.toLocaleString("vi-VN")}đ
                </TableCell>

                {/* Cột Số lượng */}
                <TableCell align="center" sx={{ verticalAlign: "middle", py: 2 }}>
                  <Box
                    component="input"
                    type="number"
                    value={item.quantity}
                    min={1}
                    onChange={(e) => {
                      const newQty = parseInt(e.target.value);
                      const newItems = cartItems.map((i) =>
                        i.id === item.id ? { ...i, quantity: newQty } : i
                      );
                      setCartItems(newItems);
                    }}
                    sx={{
                      width: "50px",
                      padding: "5px",
                      textAlign: "center",
                      border: "1px solid #ccc",
                      borderRadius: "4px",
                    }}
                  />
                </TableCell>

                {/* Cột Tổng tiền */}
                <TableCell align="center" sx={{ verticalAlign: "middle", py: 2 }}>
                  {(item.price * item.quantity).toLocaleString("vi-VN")}đ
                </TableCell>

                {/* Cột Xóa */}
                <TableCell align="center" sx={{ verticalAlign: "middle", py: 2 }}>
                  <Typography
                    variant="body2"
                    sx={{ cursor: "pointer", color: "#757575", "&:hover": { color: "red" } }}
                    onClick={() => {
                      setCartItems(cartItems.filter((i) => i.id !== item.id));
                    }}
                  >
                    Xóa
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* --- Footer --- */}
      <Box sx={{ display: "flex", gap: 4, alignItems: "stretch", flexWrap: "wrap" }}> 
        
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
            justifyContent: "space-between" 
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Typography variant="body1" sx={{ mr: 2, fontSize: "1.1rem" }}>
              Tổng
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: "bold", fontSize: "1.5rem" }}>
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