import { Box, Container, Grid } from "@mui/material";
import ProductCarousel from "../../components/common/BookCarousel";
import type { Book } from "../../types/Book";
import ProductShowcase from "../../components/common/BookShowcase/BookShowcase";
import BannerCarousel from "../../components/home/BannerCarousel/BannerCarousel";
import Logo1 from "../../assets/LOGO_DHXD.png";
import PromoImage from "../../components/common/PromoImage/PromoImage";

const bannerImages = [Logo1, Logo1, Logo1];

const Home = () => {
  const fakeProducts: Book[] = Array.from({ length: 12 }).map((_, i) => ({
    _id: String(i + 1),
    title: `Sản phẩm ${i + 1}: Cuốn sách đặc biệt trong năm`,
    language: "Tiếng Việt",
    bookTypeId: "type-1",
    publisherId: "pub-1",
    authorId: "auth-1",
    translator: i % 2 === 0 ? "Nguyễn Văn A" : undefined,
    description:
      "Đây là một cuốn sách rất hay, phù hợp với nhiều đối tượng độc giả.",
    size: "20 x 13 cm",
    pageNumber: 200 + i,
    weight: 300 + i * 10,
    bookCover: i % 2 === 0 ? "Hardcover" : "Paperback",
    coverImageUrl: Logo1,
    reviewImageUrls: [
      Logo1,
      Logo1,
    ],
    averageRating: 4.2 + (i % 3) * 0.1,
    tag: i % 2 === 0 ? "Bán chạy" : "Mới",
    quantity: 10 + i,
    price: 50000 + i * 1000,
    oldPrice: 60000 + i * 1000,
    discount: 10,
    bookType: { id: "type-1", name: "Sách kỹ năng" }, 
    publisher: { id: "pub-1", name: "NXB Giáo Dục" },
    author: { id: "auth-1", name: "Tác giả A" },
  }));

  return (
    <>
      <Box
        sx={{
          width: "100%", // full chiều ngang
          backgroundColor: "#fff", // màu nền toàn bộ section banner
          display: "flex",
          justifyContent: "center", // banner căn giữa
          py: 4,
        }}
      >
        {/* BannerCarousel có chiều rộng giới hạn maxWidth nếu muốn */}
        <Box sx={{ width: { xs: "100%", md: "1200px" } }}>
          <BannerCarousel images={bannerImages} />
        </Box>
      </Box>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {/* Cột trái: Showcase */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <ProductShowcase title="SÁCH MỚI LÊN KỆ" books={fakeProducts} />
              <ProductShowcase title="COMBO BÁN CHẠY" books={fakeProducts} />
              <ProductShowcase
                title="TIÊU ĐIỂM SÁCH HAY"
                books={fakeProducts}
              />
            </Box>
          </Grid>

          {/* Cột phải */}
          <Grid size={{ xs: 12, md: 9 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 4, md: 4 }}>
                <PromoImage src={Logo1} alt="Quảng cáo" to="/duong-dan-khac" />
              </Grid>
              <Grid size={{ xs: 4, md: 4 }}>
                <PromoImage src={Logo1} alt="Quảng cáo" to="/duong-dan-khac" />
              </Grid>
              <Grid size={{ xs: 4, md: 4 }}>
                <PromoImage src={Logo1} alt="Quảng cáo" to="/duong-dan-khac" />
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <ProductCarousel title="TOP SÁCH BÁN CHẠY" books={fakeProducts} />
              <ProductCarousel title="SÁCH KỸ NĂNG SỐNG" books={fakeProducts} />
              <ProductCarousel title="SÁCH THIẾU NHI" books={fakeProducts} />
            </Box>

            <Grid container spacing={3} py={2}>
              <Grid size={{ xs: 4, md: 6 }}>
                <PromoImage src={Logo1} alt="Quảng cáo" to="/duong-dan-khac" />
              </Grid>
              <Grid size={{ xs: 4, md: 6 }}>
                <PromoImage src={Logo1} alt="Quảng cáo" to="/duong-dan-khac" />
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <ProductCarousel title="SÁCH KINH DOANH" books={fakeProducts} />
              <ProductCarousel title="SÁCH VĂN HỌC" books={fakeProducts} />
              <ProductCarousel title="GIÁ TỐT MỖI NGÀY" books={fakeProducts} />
            </Box>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default Home;
