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

// 1. Cấu hình Menu Sidebar (Đã cập nhật link sang tiếng Anh theo AllProducts.tsx)
const SIDEBAR_MENU_ITEMS = [
  { label: "TRANG CHỦ", to: "/" },
  { label: "TẤT CẢ SẢN PHẨM", to: "/products" },
  { label: "SÁCH KỸ NĂNG", to: "/products/skills" },
  { label: "SÁCH KINH DOANH", to: "/products/business" },
  { label: "SÁCH MẦM NON", to: "/products/preschool" },
  { label: "SÁCH THIẾU NHI", to: "/products/kids" },
  { label: "SÁCH NUÔI DẠY CON", to: "/products/parenting" },
  { label: "SÁCH VĂN HỌC", to: "/products/literature" },
  { label: "SÁCH THAM KHẢO", to: "/products/reference" },
  { label: "NOTEBOOK", to: "/products/notebook" },
];

// 2. Cấu hình Danh mục con (Đã đồng bộ key tiếng Anh với AllProducts.tsx)
const SIDEBAR_CATEGORIES = {
  skills: {
    label: "Sách kỹ năng",
    subCategories: {
      life: { label: "Kỹ năng sống" },
      office: { label: "Kỹ năng văn phòng công sở" }
    }
  },
  business: {
    label: "Sách kinh doanh",
    subCategories: {
      marketing: { label: "Marketing - Bán hàng" },
      management: { label: "Quản trị - Lãnh đạo" },
      invest: { label: "Đầu tư tài chính" }
    }
  },
  preschool: {
    label: "Sách mầm non",
    subCategories: {
      grade1: { label: "Bé vào lớp 1" },
      dictionary: { label: "Từ điển tranh" },
      craft: { label: "Thủ công" },
      coloring: { label: "Tập tô" },
      intellect: { label: "Phát triển trí tuệ" }
    }
  },
  kids: {
    label: "Sách thiếu nhi",
    subCategories: {
      comics: { label: "Truyện tranh màu" },
      stories: { label: "Truyện chữ" },
      science: { label: "Kiến thức khoa học" },
      life: { label: "Kỹ năng sống cho học sinh" },
    }
  },
  parenting: {
    label: "Sách nuôi dạy con",
    subCategories: {
      pregnant: { label: "Sách dành cho mẹ bầu" },
      care: { label: "Chăm sóc và giáo dục con" }
    }
  },
  literature: {
    label: "Sách văn học",
    subCategories: {
      foreign: { label: "Văn học nước ngoài" },
      vietnam: { label: "Văn học Việt Nam" }
    }
  },
  reference: {
    label: "Sách tham khảo",
    subCategories: {
      primary: { label: "Sách tiểu học" },
      middle: { label: "Sách trung học cơ sở" },
      high: { label: "Sách trung học phổ thông" }
    }
  },
  notebook: {
    label: "Notebook",
    subCategories: {
      lifestyle: { label: "Phong cách sống" },
      family: { label: "Gia đình thân yêu" },
      horoscope: { label: "Cung hoàng đạo" },
      combo: { label: "Combo notebook" }
    }
  }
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
            <ProductSidebar 
              categories={SIDEBAR_CATEGORIES} 
              sidebarMenuItems={SIDEBAR_MENU_ITEMS} 
            />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default InfoPageLayout;