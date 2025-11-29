import { Typography, Box, Grid, Container } from "@mui/material";
import { useState } from "react";
import BookCard from "../../components/common/BookCard/BookCard";
import type { Book } from "../../types/Book";
import testProductImage from "../../assets/test_product.png";
import ProductSidebar from "../../components/common/ProductSidebar/ProductSidebar";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import FilterTabs, { type FilterTabItem } from "./components/FilterTabs";
import ViewMoreLink from "./components/ViewMoreLink";

type CategoryConfig = {
  label: string;
  subCategories?: Record<string, { label: string }>;
};

// Sẽ lấy từ API sau
const categories: Record<string, CategoryConfig> = {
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

// Danh sách menu sidebar
const sidebarMenuItems = [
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

// Tabs filter cho mỗi category
const filterTabs: FilterTabItem[] = [
  { label: "Mới/Nổi bật", value: "new" },
  { label: "Bán chạy nhất", value: "bestseller" },
  { label: "Giảm giá nhiều", value: "discount" },
  { label: "Sách sắp phát hành", value: "upcoming" },
];

// Mock data sách (sẽ thay bằng API call sau)
const mockBooks: Book[] = Array.from({ length: 8 }).map((_, i) => ({
  _id: String(i + 1),
  title: `Sách ${i + 1}: Cuốn sách đặc biệt trong năm`,
  language: "Tiếng Việt",
  bookTypeId: "type-1",
  publisherId: "pub-1",
  authorId: "auth-1",
  translator: i % 2 === 0 ? "Nguyễn Văn A" : undefined,
  description: "Đây là một cuốn sách rất hay, phù hợp với nhiều đối tượng độc giả.",
  size: "20 x 13 cm",
  pageNumber: 200 + i,
  weight: 300 + i * 10,
  bookCover: i % 2 === 0 ? "Hardcover" : "Paperback",
  coverImageUrl: testProductImage,
  reviewImageUrls: [],
  averageRating: 4.2 + (i % 3) * 0.1,
  tag: i % 2 === 0 ? "Bán chạy" : "Mới",
  quantity: 10 + i,
  price: 48000 + i * 1000,
  oldPrice: 60000 + i * 1000,
  discount: 20,
  bookType: { id: "type-1", name: "Sách kỹ năng" },
  publisher: { id: "pub-1", name: "NXB Giáo Dục" },
  author: { id: "auth-1", name: "Tác giả A" },
}));

export default function AllProducts() {
  // Mỗi category có filter riêng
  const [categoryFilters, setCategoryFilters] = useState<Record<string, string>>({});

  const handleFilterChange = (categoryKey: string, newValue: string) => {
    setCategoryFilters((prev) => ({
      ...prev,
      [categoryKey]: newValue,
    }));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs
        items={[
          { label: "Danh mục", to: "/products" },
          { label: "Tất cả sản phẩm" },
        ]}
      />

      <Grid container spacing={3}>
        {/* Danh mục sản phẩm */}
        <Grid size={{ xs: 12, md: 3 }}> 
          {/* md: là 3 cột gì */}
          <ProductSidebar categories={categories} sidebarMenuItems={sidebarMenuItems} />
        </Grid>

        {/* Danh sách sách theo category */}
        <Grid size={{ xs: 12, md: 9 }}>
          {/* Tiêu đề trang sản phẩm */}
          <Box sx={{ mb: "5px", backgroundColor: "#DFDFDF", borderRadius: "6px", p: "13px" }}>
            <Typography variant="h5"
              sx={{ fontWeight: 600, color: "primary.main", fontSize: 16 }}>
              TẤT CẢ SẢN PHẨM
            </Typography>
          </Box>
          {/* Hiển thị từng category */}
          {Object.entries(categories).map(([categoryKey, categoryConfig]) => (
            <Box key={categoryKey} sx={{ mb: "18px", backgroundColor: "#ffffff", borderRadius: "6px" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  p: "13px",
                  backgroundColor: "#DFDFDF",
                  borderRadius: "6px 6px 0 0",
                  gap: 1,
                }}
              >
                {/* Tiêu đề category */}
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: 16,
                    color: "primary.main",
                    textTransform: "uppercase",
                  }}
                >
                  {categoryConfig.label}
                </Typography>

                {/* Tabs filter */}
                <FilterTabs
                  tabs={filterTabs.map((tab) => ({
                    ...tab,
                    to: `/products/${categoryKey}?sort_by=${tab.value}`, // TODO: fix sau, ấn vào filter vẫn ở trang all products
                  }))}
                  value={categoryFilters[categoryKey] || "new"}
                  onChange={(_event, newValue) => handleFilterChange(categoryKey, newValue)}
                />
              </Box>

              {/* Danh sách sách */}
              <Grid container spacing={2} sx={{ p: "18px 15px 0px 15px" }}>
                {mockBooks.slice(0, 4).map((book) => (
                  <Grid key={book._id} size={{ xs: 6, sm: 4, md: 3, }}>
                    <BookCard
                      book={book}
                      onClick={() => console.log("Click", book.title)}
                    />
                  </Grid>
                ))}
              </Grid>

              {/* Link "Xem tất cả" */}
              <ViewMoreLink to={`/products/${categoryKey}`} />
            </Box>
          ))}
        </Grid>
      </Grid>
    </Container>
  );
}
