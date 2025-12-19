import { 
  Paper, Box, Typography, Button, styled, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton, Divider
} from "@mui/material";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CloseIcon from "@mui/icons-material/Close";
import React, { useState } from "react";
// Import useNavigate de chuyen trang
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

interface VoucherCardProps {
  leftMainText: string;
  discountText: string;
  maxDiscountText: string;
  minOrderText: string;
  // Bo sung props de xu ly logic luu voucher
  onCollect?: () => void;
  isCollected?: boolean;
  isLoading?: boolean;
  // Prop de phan biet trang MyCoupons
  isMyVoucher?: boolean;
  // Props cho Popup chi tiet
  code?: string;
  endDate?: string | Date;
  description?: string;
}

// --- STYLED COMPONENTS ---

const VoucherContainer = styled(Paper)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "110px 1fr 100px",
  borderRadius: "12px",
  overflow: "hidden",
  height: "110px",
  width: "400px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  transition: "transform 0.2s, box-shadow 0.2s",
  "&:hover": {
    transform: "translateY(-2px)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  },
  backgroundColor: "white",
}));

const LeftPart = styled(Box)(({ theme }) => ({
  width: "110px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(1),
  color: "white",
  backgroundColor: "#1B5E20",
  borderRight: "2px dashed white",
  height: "100%",
  boxSizing: "border-box",
}));

const MiddlePart = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "flex-start",
  padding: theme.spacing(1, 2),
  backgroundColor: "#E8F5E9",
  height: "100%",
  overflow: "hidden",
  boxSizing: "border-box",
  position: "relative",
}));

const RightPart = styled(Box)(({ theme }) => ({
  width: "100px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(1),
  backgroundColor: "#E8F5E9",
  borderLeft: "1px dashed rgba(0,0,0,0.1)",
  height: "100%",
  boxSizing: "border-box",
}));

const CollectButton = styled(Button)(({ theme }) => ({
  minWidth: "70px",
  padding: "4px 10px",
  borderRadius: "20px",
  fontWeight: "bold",
  fontSize: "0.8rem",
  color: "white",
  backgroundColor: "#1B5E20",
  textTransform: "none",
  whiteSpace: "nowrap",
  "&:hover": {
    backgroundColor: "#0D3312",
  },
  "&.Mui-disabled": {
    backgroundColor: "#ccc",
    color: "#666",
  }
}));

const TruncateTypography = styled(Typography)({
  width: "100%",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
  display: "block",
});

const DetailText = styled(Typography)({
  fontSize: "0.65rem",
  color: "#1B5E20",
  position: "absolute",
  bottom: "6px",
  right: "8px",
  cursor: "pointer",
  fontWeight: 500,
  "&:hover": {
    textDecoration: "underline",
  }
});

const CodeBox = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#f4f4f4",
  padding: theme.spacing(1, 2),
  borderRadius: "8px",
  border: "1px dashed #1B5E20",
  marginTop: theme.spacing(1),
}));

const VoucherCard = ({
  leftMainText,
  discountText,
  maxDiscountText,
  minOrderText,
  onCollect,
  isCollected = false,
  isLoading = false,
  isMyVoucher = false,
  code,
  endDate,
  description,
}: VoucherCardProps) => {
  const navigate = useNavigate();
  
  // --- CODE MOI: State quan ly Popup ---
  const [openDetail, setOpenDetail] = useState(false);

  const handleOpen = () => setOpenDetail(true);
  const handleClose = () => setOpenDetail(false);

  const handleCopyCode = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      toast.success("Đã sao chép mã giảm giá!");
    }
  };

  const formatDate = (dateInput?: string | Date) => {
    if (!dateInput) return "Không giới hạn";
    return new Intl.DateTimeFormat("vi-VN").format(new Date(dateInput));
  };

  return (
    <>
      <VoucherContainer elevation={0}>
        <LeftPart>
          <Box
            sx={{
              backgroundColor: "white",
              borderRadius: "50%",
              width: "36px",
              height: "36px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "6px",
              color: "#1B5E20",
            }}
          >
            <LocalOfferIcon fontSize="small" color="inherit" />
          </Box>
          <Typography
            fontWeight="bold"
            fontSize="0.75rem"
            textAlign="center"
            sx={{ wordBreak: "break-word", lineHeight: 1.2, width: "100%" }}
          >
            {leftMainText}
          </Typography>
        </LeftPart>

        <MiddlePart>
          <TruncateTypography fontWeight="bold" fontSize="1rem" color="#1B5E20" title={discountText}>
            {discountText}
          </TruncateTypography>
          <TruncateTypography fontSize="0.75rem" color="text.secondary">
            {maxDiscountText}
          </TruncateTypography>
          <TruncateTypography fontSize="0.75rem" color="text.secondary">
            {minOrderText}
          </TruncateTypography>
          <DetailText 
            onClick={handleOpen}>Chi tiết
          </DetailText>
        </MiddlePart>

        <RightPart>
          {isMyVoucher ? (
            <CollectButton size="small" variant="contained" disableElevation onClick={() => navigate("/products")}>
              Dùng ngay
            </CollectButton>
          ) : (
            <CollectButton 
              size="small" variant="contained" disableElevation 
              onClick={onCollect} 
              disabled={isCollected || isLoading}
            >
              {isLoading ? <CircularProgress size={16} color="inherit" /> : isCollected ? "Đã lưu" : "Lưu"}
            </CollectButton>
          )}
        </RightPart>
      </VoucherContainer>

      {/* --- Popup Chi tiet Voucher --- */}
      <Dialog open={openDetail} onClose={handleClose} fullWidth maxWidth="xs">
        <DialogTitle sx={{ m: 0, p: 2, fontWeight: "bold", color: "#1B5E20", display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Chi tiết Voucher
          <IconButton onClick={handleClose} size="small"><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Box sx={{ mb: 2 }}>
            <Typography variant="caption" color="text.secondary">Mã giảm giá</Typography>
            <CodeBox>
              <Typography fontWeight="bold" sx={{ letterSpacing: 1 }}>{code || "N/A"}</Typography>
              <IconButton size="small" onClick={handleCopyCode} color="primary">
                <ContentCopyIcon fontSize="small" />
              </IconButton>
            </CodeBox>
          </Box>

          <Box sx={{ mb: 2 }}>
            <Typography variant="subtitle2" fontWeight="bold">Hạn sử dụng</Typography>
            <Typography variant="body2" color="error">Đến hết ngày: {formatDate(endDate)}</Typography>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          <Box>
            <Typography variant="subtitle2" fontWeight="bold" gutterBottom>Điều kiện áp dụng</Typography>
            <Typography variant="body2" component="div" sx={{ color: "text.secondary", whiteSpace: "pre-line" }}>
              • {discountText} {maxDiscountText !== "Không giới hạn" ? `(${maxDiscountText})` : ""}<br />
              • {minOrderText}<br />
              {description && `• ${description}`}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit" sx={{ textTransform: "none" }}>Đóng</Button>
          {isMyVoucher && (
            <Button 
              variant="contained" 
              sx={{ backgroundColor: "#1B5E20", "&:hover": { backgroundColor: "#0D3312" }, textTransform: "none" }}
              onClick={() => { handleClose(); navigate("/products"); }}
            >
              Dùng ngay
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export default VoucherCard;