import { Typography, Box, Grid, Container, CircularProgress } from "@mui/material";
import { useEffect, useState } from "react";
import BookCard from "../../components/common/BookCard/BookCard";
import type { Book } from "../../types/Book";
import type { BookType } from "../../types/BookType";
import ProductSidebar from "../../components/common/ProductSidebar/ProductSidebar";
import Breadcrumbs from "../../components/common/Breadcrumbs";
import FilterTabs, { type FilterTabItem } from "./components/FilterTabs";
import ViewMoreLink from "./components/ViewMoreLink";
import { bookTypeService } from "../../services/bookTypeService";
import { bookService } from "../../services/bookService";

// Tabs filter cho mỗi category (chỉ dùng để điều hướng sang trang category chi tiết)
const filterTabs: FilterTabItem[] = [
  { label: "Mới/Nổi bật", value: "new" },
  { label: "Bán chạy nhất", value: "bestseller" },
  { label: "Giảm giá nhiều", value: "discount" },
  { label: "Sách sắp phát hành", value: "upcoming" },
];

interface CategoryGroup {
  type: BookType;
  books: Book[];
}

export default function AllProducts() {
  const [groups, setGroups] = useState<CategoryGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const resTypesParents = await bookTypeService.getParents();
        if (resTypesParents?.success && Array.isArray(resTypesParents.data)) {
          const parentTypes: BookType[] = resTypesParents.data;

          const loadedGroups = await Promise.all(
            parentTypes.map(async (t: BookType) => {
              const res = await bookService.getByParentType(t.slug, 8);
              return {
                type: t,
                books: res?.success && Array.isArray(res?.data) ? (res.data as Book[]) : [],
              };
            })
          );

          // Chỉ giữ những nhóm có sách
          setGroups(loadedGroups.filter((g) => g.books.length > 0));
        } else {
          setGroups([]);
        }
      } catch (error) {
        console.error("Lỗi khi load dữ liệu AllProducts:", error);
        setGroups([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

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
          <ProductSidebar />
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

          {/* Loading */}
          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
              <CircularProgress />
            </Box>
          )}

          {/* Không có dữ liệu */}
          {!loading && groups.length === 0 && (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <Typography variant="body1" color="text.secondary">
                Không tìm thấy danh mục / sản phẩm nào
              </Typography>
            </Box>
          )}

          {/* Hiển thị từng category */}
          {!loading && groups.map((group) => {
            const categoryKey = group.type.slug;
            const categoryLabel = group.type.name;

            if (!group.books || group.books.length === 0) {
              return null;
            }

            return (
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
                  {categoryLabel}
                </Typography>

                {/* Tabs filter */}
                <FilterTabs
                  tabs={filterTabs.map((tab) => ({
                    ...tab,
                    to: `/products/${categoryKey}?sort_by=${tab.value}`,
                  }))}
                  // Ở trang AllProducts, Tabs chỉ để điều hướng, không cần state filter riêng
                  value={"new"}
                  onChange={() => {}}
                />
              </Box>

              {/* Danh sách sách (tối đa 4 cuốn mỗi category) */}
              <Grid container spacing={2} sx={{ p: "18px 15px 0px 15px" }}>
                {group.books.slice(0, 4).map((book) => (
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
          );
          })}
        </Grid>
      </Grid>
    </Container>
  );
}
