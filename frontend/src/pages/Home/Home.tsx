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

import Logo1 from "../../assets/LOGO_DHXD.png";
import type { Post } from "../../types/Post";
import { postService } from "../../services/postService";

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
  const [posts, setPosts] = useState<Post[]>([]);

  const [topBanners, setTopBanners] = useState<Banner[]>([]);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Sách mới
        const resNew = await bookService.getAll();
        setBooksNew(
          resNew?.success && Array.isArray(resNew.data)
            ? resNew.data.slice(0, 12)
            : []
        );

        // Top bán chạy
        const resTop = await bookService.getAll();
        setBooksTop(
          resTop?.success && Array.isArray(resTop.data)
            ? resTop.data.slice(0, 12)
            : []
        );

        // Lấy danh sách cha (tối đa 7)
        const resTypesParents = await bookTypeService.getParents();
        if (resTypesParents?.success && Array.isArray(resTypesParents.data)) {
          const parentTypes: BookType[] = resTypesParents.data.slice(0, 7);
          const groups = await Promise.all(
            parentTypes.map(async (t: BookType) => {
              const res = await bookService.getByParentType(t._id, 12);
              return {
                type: t,
                books: res?.success && Array.isArray(res?.data) ? res.data : [],
              };
            })
          );

          // Lấy bài viết mới nhất
          const resPosts = await postService.getAll();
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
        const resTopBanners = await bannerService.getAll(
          1,
          20,
          "HOME_TOP",
          true
        );
        const rawTop =
          resTopBanners?.success && Array.isArray(resTopBanners.data)
            ? resTopBanners.data
            : [];
        const safeTop = rawTop.filter(
          (b: Banner) => normalize(b.position) === "HOME_TOP"
        );
        setTopBanners(safeTop);

        // Lấy banner HOME_MIDDLE (lọc lại theo position)
        const resMiddleBanners = await bannerService.getAll(
          1,
          20,
          "HOME_MIDDLE",
          true
        );
        const rawMiddle =
          resMiddleBanners?.success && Array.isArray(resMiddleBanners.data)
            ? resMiddleBanners.data
            : [];
        const safeMiddle = rawMiddle.filter(
          (b: Banner) => normalize(b.position) === "HOME_MIDDLE"
        );
        setMiddleBanners(safeMiddle);
      } catch (err) {
        console.error("Lỗi tải dữ liệu home:", err);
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
          m: 0,
          p: 0,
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
                  : [Logo1, Logo1, Logo1]
              }
            />
          </Box>
        </Box>
      </Container>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Grid container spacing={2}>
          {/* Cột trái: 3 showcase */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <ProductShowcase title="SÁCH MỚI LÊN KỆ" books={booksNew} />

              {categoryShowcase1 && (
                <ProductShowcase
                  title={categoryShowcase1.type.name}
                  books={categoryShowcase1.books}
                />
              )}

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

            {/* Top bán chạy */}
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 3, mt: 3 }}
            >
              <ProductCarousel title="TOP SÁCH BÁN CHẠY" books={booksTop} />
            </Box>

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
                .concat(Array(2).fill(null)) // thêm null nếu thiếu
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
                    author={`${p.authorId?.firstName || ""} ${
                      p.authorId?.lastName || ""
                    }`}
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
    </>
  );
};

export default Home;
