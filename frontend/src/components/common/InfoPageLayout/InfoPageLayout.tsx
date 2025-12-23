// Đây là component layout cho các trang sử dụng bố cục như các trang: "Điều khoản sử dụng, Hướng dẫn mua hàng, ..."
import { type ReactNode } from "react"; 
import { Box, Container, Grid, Paper, Typography } from "@mui/material"; 
import Breadcrumbs, { type BreadcrumbItem } from "../Breadcrumbs/Breadcrumbs";
import ProductSidebar from "../ProductSidebar/ProductSidebar";

// Định nghĩa props cho Layout
type InfoPageLayoutProps = {
  children: ReactNode;      
  title: string;            
  breadcrumbItems?: BreadcrumbItem[]; 
};

const InfoPageLayout = ({ 
  children, 
  title, 
  breadcrumbItems = [] 
}: InfoPageLayoutProps) => {
  return (
    <Box sx={{ backgroundColor: "#F5F5F5", minHeight: "100vh", pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: 2 }}>
        
        {/* Breadcrumbs */}
        <Breadcrumbs items={breadcrumbItems} />

        {/* Grid Container */}
        <Grid container spacing={3}>
          {/* CỘT CONTENT (BÊN TRÁI) */}
          <Grid size={{ xs: 12, md: 9 }}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 4, 
                borderRadius: 0, 
                backgroundColor: "#fff",
                minHeight: "500px"
              }}
            >
              {/* Tiêu đề trang */}
              <Typography 
                variant="h4" 
                component="h1" 
                sx={{ 
                  fontWeight: 700, 
                  textTransform: "uppercase", 
                  mb: 3,
                  fontSize: "24px",
                  color: "#333"
                }}
              >
                {title}
              </Typography>

              {/* Nội dung chi tiết */}
              <Box sx={{ 
                color: "#333", 
                lineHeight: 1.8, 
                fontSize: "14px",
                "& p": { marginBottom: 2 }, 
                "& ul": { paddingLeft: 3, marginBottom: 2 }, 
                "& li": { marginBottom: 0.5 }
              }}>
                {children}
              </Box>
            </Paper>
          </Grid>

          {/* CỘT SIDEBAR (BÊN PHẢI) */}
          <Grid size={{ xs: 12, md: 3 }}>
            <ProductSidebar />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default InfoPageLayout;