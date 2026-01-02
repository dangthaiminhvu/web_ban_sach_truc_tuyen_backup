import {
  Box,
  Typography,
  Link as MuiLink,
  Grid,
  Container,
  Stack,
} from "@mui/material";
import { Link } from "react-router-dom";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import SentimentSatisfiedIcon from "@mui/icons-material/SentimentSatisfied";
import PhoneIcon from "@mui/icons-material/Phone";
import NumbersIcon from "@mui/icons-material/Numbers";
import EmailIcon from "@mui/icons-material/Email";
import Logo from "../../../components/common/Logo/Logo";
import thongBaoBoCongThuong from "../../../assets/da-thong-bao-bo-cong-thuong.png";
import { useEffect, useState } from "react";
import { companyService } from "../../../services/companyService";
import type { Company } from "../../../types/Company";
import type { Branch } from "../../../types/Branch";
import { branchService } from "../../../services/branchService";
import { AddBusiness, Business } from "@mui/icons-material";
import theme from "../../../themes/theme";

<img
  src={thongBaoBoCongThuong}
  alt="ĐÃ THÔNG BÁO BỘ CÔNG THƯƠNG"
  style={{ height: "60px" }}
/>;

const Footer = () => {
  const [company, setCompany] = useState<Company | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        const [compRes, branchRes] = await Promise.all([
          companyService.get(0, 1),
          branchService.get(0, 2, { status: "ACTIVE" }),
        ]);
        if (compRes.success && compRes.data.length > 0)
          setCompany(compRes.data[0]);
        if (branchRes.success) setBranches(branchRes.data);
      } catch (error) {
        console.error("Lỗi Footer:", error);
      }
    };
    fetchFooterData();
  }, []);

  return (
    <>
      {/* --- Thanh icon phía trên --- */}
      <Box sx={{ bgcolor: "white", color: "black", py: 3 }}>
        <Container maxWidth="lg">
          <Grid
            container
            spacing={2}
            justifyContent="space-between"
            alignItems="center"
          >
            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ textAlign: "center" }}>
              <LocalShippingIcon sx={{ fontSize: 40 }} />
              <Typography fontWeight="bold">MIỄN PHÍ VẬN CHUYỂN</Typography>
              <Typography variant="body2">cho đơn hàng trên 500000đ</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ textAlign: "center" }}>
              <AttachMoneyIcon sx={{ fontSize: 40 }} />
              <Typography fontWeight="bold">SHIP COD TOÀN QUỐC</Typography>
              <Typography variant="body2">thanh toán khi nhận sách</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ textAlign: "center" }}>
              <SentimentSatisfiedIcon sx={{ fontSize: 40 }} />
              <Typography fontWeight="bold">MIỄN PHÍ ĐỔI TRẢ HÀNG</Typography>
              <Typography variant="body2">trong vòng 10 ngày</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }} sx={{ textAlign: "center" }}>
              <PhoneIcon sx={{ fontSize: 40 }} />
              <Typography fontWeight="bold">HOTLINE</Typography>
              <Typography variant="body2">
                {company?.mainPhone || "0987654321"}
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* --- Phần chính footer --- */}
      <Box sx={{ bgcolor: "#0b3822", color: "white", py: 6 }}>
        <Container maxWidth="lg">
          <Grid container columnSpacing={10} rowSpacing={0}>
            {/* --- Cột 1: Logo và địa chỉ --- */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Logo variant="light" height={72} widthRatio={1} />

              <Typography
                variant="body2"
                sx={{
                  mt: 2,
                  fontSize: "0.85rem",
                  lineHeight: 1.8,
                  fontWeight: "bold",
                }}
              >
                {company?.name || "CÔNG TY TNHH MÙI MỰC"}
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 1.5 }}
              >
                <NumbersIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                  Mã số thuế: {company?.taxCode || ""}
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                alignItems="flex-start"
                sx={{ mt: 1.5 }}
              >
                <Business fontSize="small" />
                <Typography
                  variant="body2"
                  sx={{ fontSize: "0.85rem", lineHeight: 1.6 }}
                >
                  Văn phòng chính: {company?.storeAddress || "Đang cập nhật..."}
                </Typography>
              </Stack>

              <Stack
                direction="row"
                spacing={1}
                alignItems="flex-start"
                sx={{ mt: 2 }}
              >
                <AddBusiness fontSize="small" />
                <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                  Các chi nhánh:
                </Typography>
              </Stack>

              {/* Hiển thị danh sách chi nhánh từ database */}
              {branches.map((branch) => (
                <Box
                  key={branch._id}
                  sx={{
                    mt: 2,
                    borderLeft: "2px solid rgba(255,255,255,0.1)",
                    pl: 1.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: theme.palette.green[200],
                      mb: 0.5,
                    }}
                  >
                    {branch.name}
                  </Typography>

                  {/* Dòng địa chỉ có Icon */}
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="flex-start"
                    sx={{ mb: 0.5 }}
                  >
                    <Business
                      sx={{ fontSize: "0.9rem", mt: 0.3, opacity: 0.7 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ fontSize: "0.8rem", opacity: 0.8 }}
                    >
                      {branch.address}
                    </Typography>
                  </Stack>

                  {/* Dòng số điện thoại có Icon */}
                  <Stack direction="row" spacing={1} alignItems="center">
                    <PhoneIcon sx={{ fontSize: "0.9rem", opacity: 0.7 }} />
                    <Typography
                      variant="body2"
                      sx={{ fontSize: "0.8rem", opacity: 0.8 }}
                    >
                      {branch.phone}
                    </Typography>
                  </Stack>
                </Box>
              ))}

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 2 }}
              >
                <EmailIcon fontSize="small" />
                <Typography variant="body2" sx={{ fontSize: "0.85rem" }}>
                  {company?.mainEmail || "cskh@gmail.com"}
                </Typography>
              </Stack>
            </Grid>

            {/* --- Cột 2: Tin tức --- */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{
                  fontWeight: "bold",
                  pb: 1,
                  borderBottom: "1px dotted rgba(255,255,255,0.3)",
                  mb: 2,
                }}
              >
                TIN TỨC
              </Typography>
              <MuiLink
                component={Link}
                to="/about"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Giới thiệu
              </MuiLink>
              <MuiLink
                component={Link}
                to="/book-reviews"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Điểm sách
              </MuiLink>
              <MuiLink
                component={Link}
                to="/recruitment"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Tuyển dụng
              </MuiLink>
              <MuiLink
                component={Link}
                to="/events"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Sự kiện
              </MuiLink>
              <MuiLink
                component={Link}
                to="/promotions"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Tin khuyến mãi
              </MuiLink>
            </Grid>

            {/* --- Cột 3: Hỗ trợ khách hàng --- */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{
                  fontWeight: "bold",
                  pb: 1,
                  borderBottom: "1px dotted rgba(255,255,255,0.3)",
                  mb: 2,
                }}
              >
                HỖ TRỢ KHÁCH HÀNG
              </Typography>
              <MuiLink
                component={Link}
                to="/terms"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Điều khoản sử dụng
              </MuiLink>
              <MuiLink
                component={Link}
                to="/purchase-guide"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Hướng dẫn mua hàng
              </MuiLink>
              <MuiLink
                component={Link}
                to="/payment-methods"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Phương thức thanh toán
              </MuiLink>
              <MuiLink
                component={Link}
                to="/shipping-methods"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Phương thức giao hàng
              </MuiLink>
              <MuiLink
                component={Link}
                to="/return-policy"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Chính sách đổi trả
              </MuiLink>
              <MuiLink
                component={Link}
                to="/privacy"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Bảo mật thông tin
              </MuiLink>
            </Grid>

            {/* --- Cột 4: Thông tin --- */}
            <Grid size={{ xs: 12, md: 3 }}>
              <Typography
                variant="subtitle1"
                gutterBottom
                sx={{
                  fontWeight: "bold",
                  pb: 1,
                  borderBottom: "1px dotted rgba(255,255,255,0.3)",
                  mb: 2,
                }}
              >
                THÔNG TIN
              </Typography>
              <MuiLink
                component={Link}
                to="/account"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Đăng nhập
              </MuiLink>
              <MuiLink
                component={Link}
                to="/register"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Đăng ký
              </MuiLink>
              <MuiLink
                component={Link}
                to="/orders"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Tra cứu đơn hàng
              </MuiLink>
              <MuiLink
                component={Link}
                to="/contact"
                color="inherit"
                underline="hover"
                display="block"
                sx={{ mb: 1.2, fontSize: "0.9rem" }}
              >
                Liên hệ
              </MuiLink>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* --- Dải nền xanh nhạt hơn --- */}
      <Box
        sx={{
          bgcolor: "#145c38",
          color: "white",
          py: 1.5, // giảm khoảng cách trên dưới
        }}
      >
        <Container maxWidth="lg" sx={{ p: 0 }}>
          <Grid container alignItems="center" spacing={1}>
            <Grid size={{ xs: 12, md: 3 }}>
              <img
                src={thongBaoBoCongThuong}
                alt="ĐÃ THÔNG BÁO BỘ CÔNG THƯƠNG"
                style={{ height: "60px", display: "block" }}
              />
            </Grid>

            <Grid
              size={{ xs: 12, md: 9 }}
              sx={{
                textAlign: { xs: "center", md: "right" },
                mt: { xs: 1, md: 0 },
              }}
            >
              <Typography
                variant="body2"
                sx={{ opacity: 0.85, fontSize: "0.85rem", lineHeight: 1.6 }}
              >
                © Bản quyền thuộc về Công ty TNHH TM và DV Mùi Mực
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </>
  );
};

export default Footer;
