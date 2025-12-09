import { useEffect, useState } from "react";
import { Box, Container, Grid } from "@mui/material";

import { bookService } from "../../services/bookService";
import { bookTypeService } from "../../services/bookTypeService";
import { bannerService } from "../../services/bannerService";

import type { Book } from "../../types/Book";
import type { BookType } from "../../types/BookType";
import type { Banner } from "../../types/Banner";

import ProductCarousel from "../../components/common/BookCarousel";
import ProductShowcase from "../../components/common/BookShowcase/BookShowcase";
import BannerCarousel from "../../components/home/BannerCarousel/BannerCarousel";
import PromoImage from "../../components/common/PromoImage/PromoImage";
import PostCard from "../../components/common/PostCard/PostCard";

import DefaultBanner from "../../assets/default_banner_image.jpg";
import BannerSachMoi from "../../assets/BannerSachMoi.jpg";
import Logo1 from "../../assets/LOGO_DHXD.png";
import type { Post } from "../../types/Post";
import { postService } from "../../services/postService";
import { useSplash } from "../../contexts/SplashContext";
import BestSellerSection from "../../components/common/BestSellerSection/BestSellerSection";
import HomeActions from "../../components/home/HomeActions/HomeActions";
import NewBooksSection from "../../components/common/NewBooksSection/NewBooksSection";

const Home = () => {
  const { setHomeLoaded } = useSplash();

  const [booksNew, setBooksNew] = useState<Book[]>([]);
  const [booksTop, setBooksTop] = useState<Book[]>([]);
  const [_, setCategoryShowcase1] = useState<{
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

  const [posts, setPosts] = useState<Post[]>([]);
  const [topBanners, setTopBanners] = useState<Banner[]>([]);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Sách mới
        const resNew = await bookService.get();
        setBooksNew(
          resNew?.success && Array.isArray(resNew.data)
            ? resNew.data.slice(0, 15)
            : []
        );

        // Top bán chạy
        const resTop = await bookService.get();
        setBooksTop(
          resTop?.success && Array.isArray(resTop.data)
            ? resTop.data.slice(0, 10)
            : []
        );

        // Lấy danh sách cha (tối đa 7)
        const resTypesParents = await bookTypeService.getParents();
        if (resTypesParents?.success && Array.isArray(resTypesParents.data)) {
          const parentTypes: BookType[] = resTypesParents.data.slice(0, 7);
          const groups = await Promise.all(
            parentTypes.map(async (t: BookType) => {
              const res = await bookService.getByParentType(t.slug, 12);
              return {
                type: t,
                books: res?.success && Array.isArray(res?.data) ? res.data : [],
              };
            })
          );

          // Lấy bài viết mới nhất
          const resPosts = await postService.get(0, 12, {
            type: "BOOK REVIEWS",
          });
          setPosts(
            resPosts?.success && Array.isArray(resPosts.data)
              ? resPosts.data.slice(0, 4)
              : []
          );

          const [firstGroup, secondGroup, ...restGroups] = groups;
          setCategoryShowcase1(firstGroup ?? null);
          setCategoryShowcase2(secondGroup ?? null);
          setCarouselGroups(restGroups.slice(0, 6));
        }

        // Helper chuẩn hoá position để tránh sai hoa/thường hoặc khoảng trắng
        const normalize = (v?: string) => (v || "").trim().toUpperCase();

        // Lấy banner HOME_TOP (lọc lại theo position)
        const resTopBanners = await bannerService.get(0, 20, {
          position: "HOME_TOP",
          isActive: true,
        });
        const safeTop = Array.isArray(resTopBanners.data)
          ? resTopBanners.data.filter(
              (b: Banner) => normalize(b.position) === "HOME_TOP"
            )
          : [];
        setTopBanners(safeTop);

        // Lấy banner HOME_MIDDLE (lọc lại theo position)
        const resMiddleBanners = await bannerService.get(0, 20, {
          position: "HOME_MIDDLE",
          isActive: true,
        });
        const safeMiddle = Array.isArray(resMiddleBanners.data)
          ? resMiddleBanners.data.filter(
              (b: Banner) => normalize(b.position) === "HOME_MIDDLE"
            )
          : [];
        setMiddleBanners(safeMiddle);
      } catch (err) {
        console.error("Lỗi tải dữ liệu home:", err);
      } finally {
        setHomeLoaded(true);
      }
    };

    loadData();
  }, []);

  const firstCarouselGroup = carouselGroups.slice(0, 2);
  const secondCarouselGroup = carouselGroups.slice(2, 5);

  return (
    <>
      {/* Banner TOP */}
      <Container
        maxWidth="xl"
        sx={{
          px: { xs: 2, md: 3 },
          mx: "auto",
        }}
      >
        <Box
          sx={{
            position: "relative",
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: "1200px",
            }}
          >
            <BannerCarousel
              images={
                topBanners.length > 0
                  ? topBanners.map((b) => b.imageUrl || Logo1)
                  : [DefaultBanner, DefaultBanner, DefaultBanner]
              }
            />
          </Box>
        </Box>
      </Container>

      {/* Top bán chạy */}
      <Box
        sx={{
          background: (theme) =>
            `linear-gradient(to right, ${theme.palette.primary.main} 50%, white 50%)`,
        }}
      >
        <BestSellerSection title="SÁCH BÁN CHẠY" books={booksTop} />
      </Box>

      <Container maxWidth="lg" sx={{ mt: 3 }}>
        <NewBooksSection
          title="Những cuốn sách mới nhất"
          imageUrl={BannerSachMoi}
          books={booksNew} // Sử dụng booksNew đã fetch
        />
      </Container>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {/* Cột trái: 3 showcase */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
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
            {/* 3 ảnh đầu HOME_MIDDLE */}
            <Grid container spacing={3}>
              {middleBanners
                .slice(0, 3) // lấy 3 cái đầu
                .concat(Array(3).fill(null)) // thêm null nếu thiếu
                .slice(0, 3)
                .map((b, idx) => (
                  <Grid size={{ xs: 4, md: 4 }} key={"mid-top-" + idx}>
                    <PromoImage
                      src={b?.imageUrl || Logo1}
                      alt={b?.title || `Promo Top ${idx + 1}`}
                    />
                  </Grid>
                ))}
            </Grid>

            {/* Carousel 1 */}
            {firstCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ProductCarousel title={g.type.name} books={g.books} />
              </Box>
            ))}

            {/* 2 ảnh tiếp theo HOME_MIDDLE */}
            <Grid container spacing={3} sx={{ mt: 3 }}>
              {middleBanners
                .slice(3, 5) // lấy 2 cái tiếp theo
                .concat(Array(2).fill(null))
                .slice(0, 2)
                .map((b, idx) => (
                  <Grid size={{ xs: 6, md: 6 }} key={"mid-bottom-" + idx}>
                    <PromoImage
                      src={b?.imageUrl || Logo1}
                      alt={b?.title || `Promo Bottom ${idx + 1}`}
                    />
                  </Grid>
                ))}
            </Grid>

            {/* Carousel 2 */}
            {secondCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ProductCarousel title={g.type.name} books={g.books} />
              </Box>
            ))}

            {/* PostCard */}
            <Grid container spacing={2} marginTop={4}>
              {posts.map((p) => (
                <Grid size={{ xs: 3 }} key={p._id}>
                  <PostCard
                    imageUrl={p.thumbnailUrl || Logo1}
                    title={p.title}
                    author={`${p.author.firstName} ${p.author.lastName}`}
                    content={p.content || ""}
                    date={new Date(p.createdAt ?? "").toLocaleDateString(
                      "vi-VN"
                    )}
                  />
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Container>
      <HomeActions />
    </>
  );
};

export default Home;
