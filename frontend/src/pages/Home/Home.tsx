import { useEffect, useState } from "react";
import { Box, Container, Grid } from "@mui/material";

import { bookService } from "../../services/bookService";
import { bookTypeService } from "../../services/bookTypeService";
import { bannerService } from "../../services/bannerService";

import type { Book } from "../../types/Book";
import type { BookTypeTree } from "../../services/bookTypeService";
import type { Banner } from "../../types/Banner";

import BookCarousel from "../../components/common/BookCarousel";
import BookShowcase from "../../components/common/BookShowcase/BookShowcase";
import BannerCarousel from "../../components/home/BannerCarousel/BannerCarousel";
import PromoImage from "../../components/common/PromoImage/PromoImage";

import DefaultBanner from "../../assets/default_banner_image.jpg";
import BannerSachMoi from "../../assets/BannerSachMoi.jpg";
import Logo1 from "../../assets/LOGO_DHXD.png";
import type { Post } from "../../types/Post";
import { postService } from "../../services/postService";
import { useSplash } from "../../contexts/SplashContext";
import BestSellerSection from "../../components/common/BestSellerSection/BestSellerSection";
import HomeActions from "../../components/home/HomeActions/HomeActions";
import NewBooksSection from "../../components/common/NewBooksSection/NewBooksSection";
import ScrollReveal from "../../components/common/ScrollReveal/ScrollReveal";
import HomePostsSection from "../../components/common/HomePostsSection/HomePostsSection";

const Home = () => {
  const { setHomeLoaded } = useSplash();

  const [booksNew, setBooksNew] = useState<Book[]>([]);
  const [booksTop, setBooksTop] = useState<Book[]>([]);

  // State cho Showcase (Cột trái)
  const [categoryShowcase1, setCategoryShowcase1] = useState<{
    type: BookTypeTree;
    books: Book[];
  } | null>(null);
  const [categoryShowcase2, setCategoryShowcase2] = useState<{
    type: BookTypeTree;
    books: Book[];
  } | null>(null);

  // State cho Carousel (Cột phải)
  const [carouselGroups, setCarouselGroups] = useState<
    { type: BookTypeTree; books: Book[] }[]
  >([]);

  const [posts, setPosts] = useState<Post[]>([]);
  const [topBanners, setTopBanners] = useState<Banner[]>([]);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const loadData = async () => {
      // 1. Reset về false để hiện Splash Screen mỗi khi vào lại Home (tùy chọn)
      setHomeLoaded(false);

      try {
        const startTime = Date.now();

        // 2. Chạy tất cả API song song để tối ưu tốc độ
        await Promise.all([
          // Fetch sách mới
          bookService
            .get(0, 15, {}, "-createdAt")
            .then((res) =>
              setBooksNew(
                res?.success && Array.isArray(res.data) ? res.data : []
              )
            ),

          // Fetch sách bán chạy
          bookService
            .get(0, 10, {}, "-soldCount")
            .then((res) =>
              setBooksTop(
                res?.success && Array.isArray(res.data) ? res.data : []
              )
            ),

          // Fetch bài viết
          postService
            .get(0, 10, { type: "BOOK REVIEWS", status: "PUBLISHED" })
            .then((res) =>
              setPosts(res?.success && Array.isArray(res.data) ? res.data : [])
            ),

          // Fetch các nhóm danh mục (Showcase & Carousel)
          bookTypeService.getTree().then(async (resTree) => {
            if (resTree?.success && Array.isArray(resTree.data)) {
              // Lấy 8 nhóm cha đầu tiên từ cây thư mục
              const parentTypes = resTree.data.slice(0, 8);

              const groups = await Promise.all(
                parentTypes.map(async (t: BookTypeTree) => {
                  const res = await bookService.getByParentType(t.slug, 12);
                  return {
                    type: t, // t ở đây bây giờ đã có sẵn t.children rồi
                    books:
                      res?.success && Array.isArray(res?.data) ? res.data : [],
                  };
                })
              );

              const [firstGroup, secondGroup, ...restGroups] = groups;
              setCategoryShowcase1(firstGroup ?? null);
              setCategoryShowcase2(secondGroup ?? null);
              setCarouselGroups(restGroups);
            }
          }),

          // Fetch Banners
          bannerService
            .get(0, 20, { position: "HOME_TOP", isActive: true })
            .then((res) => {
              setTopBanners(Array.isArray(res.data) ? res.data : []);
            }),
          bannerService
            .get(0, 20, { position: "HOME_MIDDLE", isActive: true })
            .then((res) => {
              setMiddleBanners(Array.isArray(res.data) ? res.data : []);
            }),
        ]);

        // 3. Đảm bảo Splash hiện ít nhất 800ms để tránh bị "nháy" màn hình
        const elapsed = Date.now() - startTime;
        if (elapsed < 800) {
          await new Promise((resolve) => setTimeout(resolve, 800 - elapsed));
        }
      } catch (err) {
        console.error("Lỗi tải dữ liệu home:", err);
      } finally {
        // 4. Tắt Splash Screen
        setHomeLoaded(true);
      }
    };

    loadData();
  }, [setHomeLoaded]);

  // Chia 6 nhóm Carousel còn lại thành 2 phần (3 trên - 3 dưới)
  const firstCarouselGroup = carouselGroups.slice(0, 3);
  const secondCarouselGroup = carouselGroups.slice(3, 6);

  return (
    <>
      {/* 1. Banner TOP (Thường cho hiện luôn, không cần cuộn mới hiện) */}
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

      {/* 2. Top bán chạy - Kéo xuống sẽ hiện lên */}
      <ScrollReveal>
        <Box
          sx={{
            background: (theme) =>
              `linear-gradient(to right, ${theme.palette.primary.main} 50%, white 50%)`,
          }}
        >
          <BestSellerSection title="SÁCH BÁN CHẠY" books={booksTop} />
        </Box>
      </ScrollReveal>

      {/* 3. Sách mới nhất */}
      <Container maxWidth="lg" sx={{ mt: 3 }}>
        <ScrollReveal>
          <NewBooksSection
            title="Những cuốn sách mới nhất"
            imageUrl={BannerSachMoi}
            books={booksNew}
          />
        </ScrollReveal>
      </Container>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {/* --- CỘT TRÁI: 2 SHOWCASE --- */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              {/* Showcase 1 */}
              {categoryShowcase1 && (
                <ScrollReveal>
                  <BookShowcase
                    type={categoryShowcase1.type}
                    books={categoryShowcase1.books}
                  />
                </ScrollReveal>
              )}
              {/* Showcase 2 */}
              {categoryShowcase2 && (
                <ScrollReveal>
                  <BookShowcase
                    type={categoryShowcase2.type}
                    books={categoryShowcase2.books}
                  />
                </ScrollReveal>
              )}
            </Box>
          </Grid>

          {/* --- CỘT PHẢI: LOGIC--- */}
          <Grid size={{ xs: 12, md: 9 }}>
            {/* 1. Ba ảnh đầu HOME_MIDDLE */}
            <ScrollReveal>
              <Grid container spacing={3}>
                {middleBanners
                  .slice(0, 3)
                  .concat(Array(3).fill(null))
                  .slice(0, 3)
                  .map((b, idx) => (
                    <Grid size={{ xs: 4, md: 4 }} key={"mid-top-" + idx}>
                      <PromoImage
                        src={b?.imageUrl || Logo1}
                        alt={b?.title || `Promo Top ${idx + 1}`}
                        to={b?.linkUrl}
                      />
                    </Grid>
                  ))}
              </Grid>
            </ScrollReveal>

            {/* 2. Ba Carousel ĐẦU TIÊN (Nằm dưới banner trên) */}
            {firstCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ScrollReveal>
                  <BookCarousel type={g.type} books={g.books} />
                </ScrollReveal>
              </Box>
            ))}

            {/* 3. Hai ảnh HOME_MIDDLE tiếp theo */}
            <ScrollReveal>
              <Grid container spacing={3} sx={{ mt: 3 }}>
                {middleBanners
                  .slice(3, 5)
                  .concat(Array(2).fill(null))
                  .slice(0, 2)
                  .map((b, idx) => (
                    <Grid size={{ xs: 6, md: 6 }} key={"mid-bottom-" + idx}>
                      <PromoImage
                        src={b?.imageUrl || Logo1}
                        alt={b?.title || `Promo Bottom ${idx + 1}`}
                        to={b?.linkUrl}
                      />
                    </Grid>
                  ))}
              </Grid>
            </ScrollReveal>

            {/* 4. Ba Carousel TIẾP THEO (Nằm dưới banner dưới) */}
            {secondCarouselGroup.map((g) => (
              <Box key={g.type._id} sx={{ mt: 3 }}>
                <ScrollReveal>
                  <BookCarousel type={g.type} books={g.books} />
                </ScrollReveal>
              </Box>
            ))}

            {/* 5. POST CARD */}
          </Grid>
        </Grid>
        <HomePostsSection posts={posts} />
      </Container>
      <HomeActions />
    </>
  );
};

export default Home;
