import { useEffect, useState } from "react";
import { Box, Container, Grid } from "@mui/material";

import { bookService } from "../../services/bookService";
import { bookTypeService } from "../../services/bookTypeService";

import type { Book } from "../../types/Book";
import type { BookType } from "../../types/BookType";

import ProductCarousel from "../../components/common/BookCarousel";
import ProductShowcase from "../../components/common/BookShowcase/BookShowcase";
import BannerCarousel from "../../components/home/BannerCarousel/BannerCarousel";
import PromoImage from "../../components/common/PromoImage/PromoImage";
import PostCard from "../../components/common/PostCard/PostCard";

import Logo1 from "../../assets/LOGO_DHXD.png";

const bannerImages = [Logo1, Logo1, Logo1];

const Home = () => {
  const [booksNew, setBooksNew] = useState<Book[]>([]);
  const [booksTop, setBooksTop] = useState<Book[]>([]);
  const [categoryShowcase1, setCategoryShowcase1] = useState<{
    type: BookType;
    books: Book[];
  } | null>(null);
  const [categoryShowcase2, setCategoryShowcase2] = useState<{
    type: BookType;
    books: Book[];
  } | null>(null);
  const [carouselGroups, setCarouselGroups] = useState<
    { type: BookType; books: Book[] }[]
  >([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Sách mới
        const resNew = await bookService.getAll();
        const newArr: Book[] =
          resNew?.success && Array.isArray(resNew.data)
            ? resNew.data.slice(0, 12)
            : [];
        setBooksNew(newArr);

        // Top bán chạy
        const resTop = await bookService.getAll();
        const topArr: Book[] =
          resTop?.success && Array.isArray(resTop.data)
            ? resTop.data.slice(0, 12)
            : [];
        setBooksTop(topArr);

        // Lấy danh sách cha (tối đa 7)
        const resTypesParents = await bookTypeService.getParents();
        if (resTypesParents?.success && Array.isArray(resTypesParents.data)) {
          const parentTypes: BookType[] = resTypesParents.data.slice(0, 7);

          // Lấy sách theo từng cha
          const groups = await Promise.all(
            parentTypes.map(async (t: BookType) => {
              const res = await bookService.getByParentType(t._id, 12);
              const books: Book[] =
                res?.success && Array.isArray(res?.data) ? res.data : [];
              return { type: t, books };
            })
          );

          // Showcase theo cha: nhóm 1 & 2
          const [firstGroup, secondGroup, ...restGroups] = groups;
          setCategoryShowcase1(firstGroup ?? null);
          setCategoryShowcase2(secondGroup ?? null);

          // Carousel còn lại: tối đa 6
          setCarouselGroups(restGroups.slice(0, 6));
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu home:", err);
      }
    };

    loadData();
  }, []);

  // Chia carouselGroups thành 2 nhóm: 3 đầu và 3 sau
  const firstCarouselGroup = carouselGroups.slice(0, 2);
  const secondCarouselGroup = carouselGroups.slice(2, 5);

  return (
    <>
      {/* Banner */}
      <Box
        sx={{
          width: "100%",
          backgroundColor: "#fff",
          display: "flex",
          justifyContent: "center",
          py: 4,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "1200px" } }}>
          <BannerCarousel images={bannerImages} />
        </Box>
      </Box>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {/* Cột trái: 3 showcase */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Showcase 1: Sách mới */}
              <ProductShowcase title="SÁCH MỚI LÊN KỆ" books={booksNew} />

              {/* Showcase 2 */}
              {categoryShowcase1 && (
                <ProductShowcase
                  title={categoryShowcase1.type.name}
                  books={categoryShowcase1.books}
                />
              )}

              {/* Showcase 3 */}
              {categoryShowcase2 && (
                <ProductShowcase
                  title={categoryShowcase2.type.name}
                  books={categoryShowcase2.books}
                />
              )}
            </Box>
          </Grid>

          {/* Cột phải */}
          <Grid size={{ xs: 12, md: 9 }}>
            {/* Promo trên cùng (2 promo) */}
            <Grid container spacing={3}>
              <Grid size={{ xs: 6, md: 6 }}>
                <PromoImage src={Logo1} alt="Promo" />
              </Grid>
              <Grid size={{ xs: 6, md: 6 }}>
                <PromoImage src={Logo1} alt="Promo" />
              </Grid>
            </Grid>

            {/* Top bán chạy */}
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 3 }}
            >
              <ProductCarousel title="TOP SÁCH BÁN CHẠY" books={booksTop} />
            </Box>

            {/* 3 carousel đầu tiên */}
            {firstCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ProductCarousel title={g.type.name} books={g.books} />
              </Box>
            ))}

            {/* 2 promo tiếp theo */}
            <Grid container spacing={3} sx={{ mt: 3 }}>
              <Grid size={{ xs: 6, md: 6 }}>
                <PromoImage src={Logo1} alt="Promo" />
              </Grid>
              <Grid size={{ xs: 6, md: 6 }}>
                <PromoImage src={Logo1} alt="Promo" />
              </Grid>
            </Grid>

            {/* 3 carousel tiếp theo */}
            {secondCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ProductCarousel title={g.type.name} books={g.books} />
              </Box>
            ))}

            {/* Demo PostCard - dưới cùng */}
            <Grid container spacing={2} marginTop={4}>
              {[...Array(4)].map((_, idx) => (
                <Grid size={{ xs: 3 }} key={idx}>
                  <PostCard
                    imageUrl="https://example.com/image.jpg"
                    title="Tiêu đề bài đăng mẫu"
                    author="Người đăng mẫu"
                    content="Nội dung bài đăng mẫu, có thể dài một chút để test cắt dòng... Nội dung tiếp theo sẽ bị cắt sau 3 dòng."
                    date="20/09/2025"
                  />
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default Home;
