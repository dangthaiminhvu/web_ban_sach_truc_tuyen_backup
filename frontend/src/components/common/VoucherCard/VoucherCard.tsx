import { Paper, Box, Typography, Button, styled } from "@mui/material";
import LocalOfferIcon from "@mui/icons-material/LocalOffer"; // Import 1 icon
import React from "react";

// Định nghĩa props (giữ nguyên)
interface VoucherCardProps {
  voucherType: "shipping" | "all";
  leftTopBadge?: string;
  leftMainText: string;
  leftBottomText?: string;
  rightTopBadge: string;
  rightMainText: string;
  rightConditionText: string;
}

// --- Styled Components (Sửa Cột Phải) ---

// Vỏ bọc ngoài cùng
const VoucherContainer = styled(Paper)(({ theme }) => ({
  display: "flex",
  borderRadius: "12px",
  overflow: "hidden",
  height: "120px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
}));

// Cột bên trái
const LeftColumn = styled(Box)<{ vouchertype: "shipping" | "all" }>(
  ({ theme, vouchertype }) => ({
    width: "140px",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between", 
    padding: theme.spacing(1.5, 1),
    color: "white",
    backgroundColor:
      vouchertype === "shipping" ? "rgb(74, 195, 183)" : "rgb(53, 135, 80)",
  })
);

// Cột bên phải (ĐÃ SỬA)
const RightColumn = styled(Box)<{ vouchertype: "shipping" | "all" }>(
  ({ theme, vouchertype }) => ({
    flexGrow: 1,
    padding: theme.spacing(2), // Padding 16px
    display: "flex",
    flexDirection: "column",
    justifyContent: "center", // Căn giữa text theo chiều dọc
    position: "relative", // <-- SỬA: Dùng position relative
    backgroundColor:
      vouchertype === "shipping" ? "rgb(142, 210, 168)" : "rgb(139, 204, 157)",
    color: "rgb(15, 57, 24)",
  })
);

// Badge "Khách hàng mới", "Số lượng có hạn"
const TopBadge = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(33, 100, 50)",
  color: "white",
  padding: "3px 10px", 
  borderRadius: "12px",
  fontSize: "0.75rem",
  fontWeight: "bold",
  width: "fit-content", // Ôm sát chữ
  minHeight: "21px", 
}));

// Nút "Lưu" (ĐÃ SỬA)
const CollectButton = styled(Button)<{ vouchertype: "shipping" | "all" }>(
  ({ theme, vouchertype }) => ({
    minWidth: "60px",
    padding: "6px 16px",
    borderRadius: "18px",
    fontWeight: "bold",
    color: "white",
    flexShrink: 0,
    position: "absolute", // <-- SỬA: Dùng position absolute
    top: "50%",
    right: theme.spacing(2.5), // <-- SỬA: Cách lề phải 20px
    transform: "translateY(-50%)", // Căn giữa
    backgroundColor:
      vouchertype === "shipping"
        ? "rgb(74, 195, 183)"
        : "rgb(33, 100, 50)",
    "&:hover": {
      backgroundColor:
        vouchertype === "shipping"
          ? "rgb(50, 170, 160)"
          : "rgb(20, 80, 30)",
    },
  })
);

// --- Component Chính (Sửa Cột Phải) ---

const VoucherCard = ({
  voucherType,
  leftTopBadge,
  leftMainText,
  leftBottomText,
  rightTopBadge,
  rightMainText,
  rightConditionText,
}: VoucherCardProps) => {
  return (
    <VoucherContainer>
      {/* Cột Trái */}
      <LeftColumn vouchertype={voucherType}>
        {leftTopBadge ? <TopBadge>{leftTopBadge}</TopBadge> : <Box sx={{ minHeight: '21px' }} />}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 0.5,
          }}
        >
          {voucherType === "all" && (
            <Box
              sx={{
                backgroundColor: "white",
                borderRadius: "8px",
                padding: 1,
                display: "inline-flex",
              }}
            >
              <LocalOfferIcon sx={{ color: "black", fontSize: "2.5rem" }} />
            </Box>
          )}
          <Typography fontWeight="bold" fontSize="1rem" sx={{ mt: 0.5 }}>
            {leftMainText}
          </Typography>
        </Box>
        {leftBottomText ? (
          <Typography fontSize="0.75rem" sx={{ minHeight: '18px' }}>{leftBottomText}</Typography>
        ) : (
          <Box sx={{ minHeight: '18px' }} />
        )}
      </LeftColumn>

      {/* Cột Phải (ĐÃ SỬA) */}
      <RightColumn vouchertype={voucherType}>
        {/* Phần text bên trái */}
        <Box sx={{ paddingRight: "80px" }}> {/* <-- SỬA: Thêm padding để text không đè lên nút */}
          <TopBadge>{rightTopBadge}</TopBadge>
          <Typography
            fontWeight="bold"
            fontSize="1.1rem"
            sx={{ mt: 1 }}
          >
            {rightMainText}
          </Typography>
          <Typography fontSize="0.9rem">{rightConditionText}</Typography>
        </Box>
        {/* Nút "Lưu" bên phải */}
        <CollectButton vouchertype={voucherType}>Lưu</CollectButton>
      </RightColumn>
    </VoucherContainer>
  );
};

export default VoucherCard;