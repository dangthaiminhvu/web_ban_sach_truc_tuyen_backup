import { Box, Typography, Grid, Stack, useTheme } from "@mui/material";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AutorenewOutlinedIcon from "@mui/icons-material/AutorenewOutlined";
import HeadsetMicOutlinedIcon from "@mui/icons-material/HeadsetMicOutlined";

interface ServiceFeaturesProps {
  company?: {
    mainPhone?: string;
  };
}

const ServiceFeatures = ({ company }: ServiceFeaturesProps) => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;

  const features = [
    {
      icon: <LocalShippingOutlinedIcon sx={{ fontSize: 30 }} />,
      title: "MIỄN PHÍ VẬN CHUYỂN",
      desc: "cho đơn hàng trên 500.000đ",
    },
    {
      icon: <PaymentsOutlinedIcon sx={{ fontSize: 30 }} />,
      title: "SHIP COD TOÀN QUỐC",
      desc: "thanh toán khi nhận sách",
    },
    {
      icon: <AutorenewOutlinedIcon sx={{ fontSize: 30 }} />,
      title: "MIỄN PHÍ ĐỔI TRẢ HÀNG",
      desc: "trong vòng 10 ngày",
    },
    {
      icon: <HeadsetMicOutlinedIcon sx={{ fontSize: 30 }} />,
      title: "HOTLINE",
      desc: company?.mainPhone || "0966160925 - 0989849396",
    },
  ];

  // Hàm tạo góc bo chuẩn: Chỉ có 2 cạnh và 1 cung tròn
  const Corner = ({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) => {
    const styles: any = {
      tl: {
        top: 0,
        left: 0,
        borderTop: `2px solid ${primaryColor}`,
        borderLeft: `2px solid ${primaryColor}`,
        borderTopLeftRadius: "15px",
      },
      tr: {
        top: 0,
        right: 0,
        borderTop: `2px solid ${primaryColor}`,
        borderRight: `2px solid ${primaryColor}`,
        borderTopRightRadius: "15px",
      },
      bl: {
        bottom: 0,
        left: 0,
        borderBottom: `2px solid ${primaryColor}`,
        borderLeft: `2px solid ${primaryColor}`,
        borderBottomLeftRadius: "15px",
      },
      br: {
        bottom: 0,
        right: 0,
        borderBottom: `2px solid ${primaryColor}`,
        borderRight: `2px solid ${primaryColor}`,
        borderBottomRightRadius: "15px",
      },
    };
    return (
      <Box
        sx={{
          position: "absolute",
          width: "30px",
          height: "30px",
          pointerEvents: "none",
          ...styles[pos],
        }}
      />
    );
  };

  return (
    <Box sx={{ position: "relative", p: { xs: 2, md: 3 }, width: "100%" }}>
      {/* 4 Corner Accents */}
      <Corner pos="tl" />
      <Corner pos="tr" />
      <Corner pos="bl" />
      <Corner pos="br" />

      <Grid container spacing={2}>
        {features.map((item, index) => (
          <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ color: primaryColor, display: "flex", flexShrink: 0 }}>
                {item.icon}
              </Box>
              <Box>
                {/* Dùng Typography nhưng ép Font-family và Size trực tiếp */}
                <Typography
                  sx={{
                    color: "#333",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    lineHeight: 1.2,
                    fontFamily: "'Roboto', 'Inter', sans-serif", // Ép font hệ thống
                    letterSpacing: "0.02em",
                  }}
                >
                  {item.title}
                </Typography>
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: "0.75rem",
                    lineHeight: 1.3,
                    fontFamily: "'Roboto', 'Inter', sans-serif",
                    mt: 0.2,
                  }}
                >
                  {item.desc}
                </Typography>
              </Box>
            </Stack>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ServiceFeatures;
