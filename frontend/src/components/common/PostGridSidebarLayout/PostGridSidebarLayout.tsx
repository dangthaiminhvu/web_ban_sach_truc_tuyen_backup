import { Children, type ReactNode } from "react"; 
import { Box, Container, Grid, Paper, Typography, Stack } from "@mui/material"; 
import Breadcrumbs, { type BreadcrumbItem } from "../Breadcrumbs/Breadcrumbs";
import ProductSidebar from "../ProductSidebar/ProductSidebar";

type PostGridSidebarLayoutProps = {
  children: ReactNode;      
  title: string;            
  breadcrumbItems?: BreadcrumbItem[]; 
  pagination?: ReactNode;
  singleColumn?: boolean; 
};


const PostGridSidebarLayout = ({ 
  children, 
  title, 
  breadcrumbItems = [],
  pagination,
  singleColumn = false 
}: PostGridSidebarLayoutProps) => {
  
  const arrayChildren = Children.toArray(children);
  const leftColumnChildren = !singleColumn ? arrayChildren.filter((_, index) => index % 2 === 0) : [];
  const rightColumnChildren = !singleColumn ? arrayChildren.filter((_, index) => index % 2 !== 0) : [];

  return (
    <Box sx={{ backgroundColor: "#F5F5F5", minHeight: "100vh", pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: 2 }}>
        
        <Breadcrumbs items={breadcrumbItems} />

        <Grid container spacing={3}>
          {/* CỘT CONTENT (BÊN TRÁI) */}
          <Grid size={{ xs: 12, md: 9 }} 
            sx={{ 
              position: "relative",
              zIndex: 0
            }}
          >
            
            {/* Tiêu đề trang */}
            <Box sx={{ mb: 3, borderBottom: "1px solid #e0e0e0", pb: 1 }}>
              <Typography 
                variant="h4" 
                component="h1" 
                sx={{ 
                  fontWeight: 700, 
                  textTransform: "uppercase", 
                  fontSize: "24px",
                  color: "#333"
                }}
              >
                {title}
              </Typography>
            </Box>

            {/* LOGIC HIỂN THỊ */}
            {singleColumn ? (
              <Box>{children}</Box>
            ) : (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Stack spacing={3}>
                    {leftColumnChildren}
                  </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }} sx={{ mt: { xs: 0, md: 6 } }}> 
                  <Stack spacing={3}>
                    {rightColumnChildren}
                  </Stack>
                </Grid>
              </Grid>
            )}

            {/* Phân trang */}
            <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
              {pagination}
            </Box>

          </Grid>

          {/* CỘT SIDEBAR (BÊN PHẢI) */}
          <Grid size={{ xs: 12, md: 3 }} sx={{ position: "relative", zIndex: 1 }}>
            <ProductSidebar />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default PostGridSidebarLayout;