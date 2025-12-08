import { Children, type ReactNode } from "react"; 
import { Box, Container, Grid, Paper, Typography, Stack } from "@mui/material"; 
import Breadcrumbs, { type BreadcrumbItem } from "../Breadcrumbs/Breadcrumbs";
import ProductSidebar from "../ProductSidebar/ProductSidebar";

type PostGridSidebarLayoutProps = {
  children: ReactNode;      
  title: string;            
  breadcrumbItems?: BreadcrumbItem[]; 
  pagination?: ReactNode;
  singleColumn?: boolean; // <--- THÊM PROP NÀY (Để bật chế độ 1 cột)
};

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

const SIDEBAR_CATEGORIES = {
  skills: { label: "Sách kỹ năng", subCategories: { life: { label: "Kỹ năng sống" }, office: { label: "Kỹ năng văn phòng công sở" } } },
  business: { label: "Sách kinh doanh", subCategories: { marketing: { label: "Marketing - Bán hàng" }, management: { label: "Quản trị - Lãnh đạo" }, invest: { label: "Đầu tư tài chính" } } },
  preschool: { label: "Sách mầm non", subCategories: { grade1: { label: "Bé vào lớp 1" }, dictionary: { label: "Từ điển tranh" }, craft: { label: "Thủ công" }, coloring: { label: "Tập tô" }, intellect: { label: "Phát triển trí tuệ" } } },
  kids: { label: "Sách thiếu nhi", subCategories: { comics: { label: "Truyện tranh màu" }, stories: { label: "Truyện chữ" }, science: { label: "Kiến thức khoa học" }, life: { label: "Kỹ năng sống cho học sinh" } } },
  parenting: { label: "Sách nuôi dạy con", subCategories: { pregnant: { label: "Sách dành cho mẹ bầu" }, care: { label: "Chăm sóc và giáo dục con" } } },
  literature: { label: "Sách văn học", subCategories: { foreign: { label: "Văn học nước ngoài" }, vietnam: { label: "Văn học Việt Nam" } } },
  reference: { label: "Sách tham khảo", subCategories: { primary: { label: "Sách tiểu học" }, middle: { label: "Sách trung học cơ sở" }, high: { label: "Sách trung học phổ thông" } } },
  notebook: { label: "Notebook", subCategories: { lifestyle: { label: "Phong cách sống" }, family: { label: "Gia đình thân yêu" }, horoscope: { label: "Cung hoàng đạo" }, combo: { label: "Combo notebook" } } }
};

const PostGridSidebarLayout = ({ 
  children, 
  title, 
  breadcrumbItems = [],
  pagination,
  singleColumn = false // Mặc định là false (chia 2 cột so le)
}: PostGridSidebarLayoutProps) => {
  
  // Chỉ tính toán chia cột khi không phải chế độ singleColumn
  const arrayChildren = Children.toArray(children);
  const leftColumnChildren = !singleColumn ? arrayChildren.filter((_, index) => index % 2 === 0) : [];
  const rightColumnChildren = !singleColumn ? arrayChildren.filter((_, index) => index % 2 !== 0) : [];

  return (
    <Box sx={{ backgroundColor: "#F5F5F5", minHeight: "100vh", pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: 2 }}>
        
        <Breadcrumbs items={breadcrumbItems} />

        <Grid container spacing={3}>
          {/* CỘT CONTENT (BÊN TRÁI) */}
          <Grid size={{ xs: 12, md: 9 }}>
            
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

            {/* LOGIC HIỂN THỊ QUAN TRỌNG */}
            {singleColumn ? (
              // Case 1: Hiển thị 1 cột (Dùng cho Loading, Error, Empty State)
              <Box>{children}</Box>
            ) : (
              // Case 2: Hiển thị 2 cột so le (Dùng khi có bài viết)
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

export default PostGridSidebarLayout;