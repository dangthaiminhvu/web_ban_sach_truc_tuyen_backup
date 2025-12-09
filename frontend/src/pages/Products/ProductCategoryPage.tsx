import { Box, Typography, Grid, Checkbox, FormControlLabel, Container, Divider } from "@mui/material";
import { useParams } from "react-router-dom";
import { useState, useMemo } from "react";
import BookCard from "../../components/common/BookCard/BookCard";
import type { Book } from "../../types/Book";
import testProductImage from "../../assets/test_product.png";
import ProductSidebar from "../../components/common/ProductSidebar/ProductSidebar";
import Breadcrumbs, { type BreadcrumbItem } from "../../components/common/Breadcrumbs";
import FilterTabs, { type FilterTabItem } from "./components/FilterTabs";
import Pagination from "../../components/common/Pagination/Pagination";

type CategoryConfig = {
    label: string;
    subCategories?: Record<string, { label: string }>;
};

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


// Mock data publishers
const publishers = [
    { id: "1", name: "NXB Văn học" },
    { id: "2", name: "Văn học" },
];

// Mock data price ranges
const priceRanges = [
    { id: "1", label: "Dưới 100.000₫", min: 0, max: 100000 },
    { id: "2", label: "100.000₫ - 200.000₫", min: 100000, max: 200000 },
    { id: "3", label: "200.000₫ - 300.000₫", min: 200000, max: 300000 },
    { id: "4", label: "Trên 300.000₫", min: 300000, max: Infinity },
];

// Tabs filter
const filterTabs: FilterTabItem[] = [
    { label: "Mới/Nổi bật", value: "new" },
    { label: "Bán chạy nhất", value: "bestseller" },
    { label: "Giảm giá nhiều", value: "discount" },
    { label: "Giá cao", value: "highprice" },
];

// Mock data sách (sẽ thay bằng API call sau)
const mockBooks: Book[] = Array.from({ length: 50 }).map((_, i) => ({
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

const ProductCategoryPage = () => {
    const { category, subCategory } = useParams();
    const categoryInfo = category ? categories[category] : undefined;
    const subCategoryInfo = subCategory ? categoryInfo?.subCategories?.[subCategory] : undefined;

    const [selectedFilter, setSelectedFilter] = useState<string>("new");
    const [selectedPublishers, setSelectedPublishers] = useState<string[]>([]);
    const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const booksPerPage = 20;

    // Nếu danh mục không tồn tại, hiển thị thông báo
    if (!categoryInfo) {
        return (
            <Box sx={{ p: 4, textAlign: "center" }}>
                <Typography variant="h5">Danh mục sản phẩm chưa khả dụng</Typography>
            </Box>
        );
    }

    const title = subCategoryInfo?.label ?? categoryInfo.label;

    // Tạo breadcrumb items
    const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
        const items: BreadcrumbItem[] = [
            { label: "Danh mục", to: "/products" },
        ];

        // Thêm category nếu có
        if (category) {
            items.push({
                label: categoryInfo.label,
                to: `/products/${category}`,
            });
        }

        // Thêm subcategory nếu có
        if (subCategory && subCategoryInfo) {
            items.push({
                label: subCategoryInfo.label,
            });
        } else if (category) {
            // Nếu chỉ có category, đánh dấu nó là item cuối cùng bằng cách xóa to
            items[items.length - 1].to = undefined;
        }

        return items;
    }, [category, subCategory, categoryInfo, subCategoryInfo]);

    // Tính toán sách hiển thị theo pagination
    const indexOfLastBook = currentPage * booksPerPage; // Tính toán index của sách cuối cùng trên trang hiện tại
    const indexOfFirstBook = indexOfLastBook - booksPerPage; // Tính toán index của sách đầu tiên trên trang hiện tại
    const currentBooks = mockBooks.slice(indexOfFirstBook, indexOfLastBook);
    const totalPages = Math.ceil(mockBooks.length / booksPerPage); // Tính toán tổng số trang

    const handleFilterChange = (_event: React.SyntheticEvent, newValue: string) => {
        setSelectedFilter(newValue);
        setCurrentPage(1); // Reset về trang 1 khi đổi filter
    };

    const handlePublisherChange = (publisherId: string) => {
        setSelectedPublishers((prev) =>
            prev.includes(publisherId)
                ? prev.filter((id) => id !== publisherId)
                : [...prev, publisherId]
        );
        setCurrentPage(1);
    };

    const handlePriceRangeChange = (rangeId: string) => {
        setSelectedPriceRanges((prev) =>
            prev.includes(rangeId)
                ? prev.filter((id) => id !== rangeId)
                : [...prev, rangeId]
        );
        setCurrentPage(1);
    };

    return (
        <Container maxWidth="lg" sx={{ py: 2 }}>
            {/* Breadcrumbs */}
            <Breadcrumbs items={breadcrumbItems} />

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 3 }}>
                    {/* Danh mục sản phẩm */}
                    <Box sx={{ mb: 2 }}>
                        <ProductSidebar categories={categories} sidebarMenuItems={sidebarMenuItems} />
                    </Box>

                    {/* LỌC SẢN PHẨM */}
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            backgroundColor: "#D3D3D3",
                            borderRadius: "6px 6px 0 0",
                        }}
                    >
                        <Typography
                            sx={{
                                fontWeight: 600,
                                fontSize: 16,
                                padding: 1,
                            }}
                        >
                            LỌC SẢN PHẨM
                        </Typography>
                    </Box>
                    <Box sx={{ backgroundColor: "#ffffff", borderRadius: "0 0 6px 6px", px: 3, py: 2 }}>
                        {/* NHÀ XUẤT BẢN */}
                        <Typography
                            sx={{
                                fontWeight: 600,
                                mb: 1,
                                textTransform: "uppercase",
                                fontSize: 14,
                            }}
                        >
                            NHÀ XUẤT BẢN
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                            {publishers.map((publisher) => (
                                <FormControlLabel
                                    key={publisher.id}
                                    control={
                                        <Checkbox
                                            checked={selectedPublishers.includes(publisher.id)}
                                            onChange={() => handlePublisherChange(publisher.id)}
                                            size="small"
                                            sx={{
                                                color: "primary.main",
                                                "&.Mui-checked": {
                                                    color: "primary.main",
                                                },
                                            }}
                                        />
                                    }
                                    label={
                                        <Typography sx={{ fontSize: 13 }}>
                                            {publisher.name}
                                        </Typography>
                                    }
                                />
                            ))}
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        {/* GIÁ */}
                        <Typography
                            sx={{
                                fontWeight: 700,
                                mb: 1,
                                textTransform: "uppercase",
                                fontSize: 14,
                            }}
                        >
                            GIÁ
                        </Typography>
                        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                            {priceRanges.map((range) => (
                                <FormControlLabel
                                    key={range.id}
                                    control={
                                        <Checkbox
                                            checked={selectedPriceRanges.includes(range.id)}
                                            onChange={() => handlePriceRangeChange(range.id)}
                                            size="small"
                                            sx={{
                                                color: "primary.main",
                                                "&.Mui-checked": {
                                                    color: "primary.main",
                                                },
                                            }}
                                        />
                                    }
                                    label={
                                        <Typography sx={{ fontSize: 13 }}>
                                            {range.label}
                                        </Typography>
                                    }
                                />
                            ))}
                        </Box>
                    </Box>
                </Grid>

                {/* Nội dung chính */}
                <Grid size={{ xs: 12, md: 9 }}>
                    {/* Tiêu đề category và tabs filter */}
                    <Box
                        sx={{
                            mb: "18px",
                            backgroundColor: "#ffffff",
                            borderRadius: "6px",
                        }}
                    >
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
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 600,
                                    fontSize: 16,
                                    color: "primary.main",
                                    textTransform: "uppercase",
                                }}
                            >
                                {title}
                            </Typography>

                            <FilterTabs
                                tabs={filterTabs.map((tab) => ({
                                    ...tab,
                                    to: subCategory
                                        ? `/products/${category}/${subCategory}?sort_by=${tab.value}`
                                        : `/products/${category}?sort_by=${tab.value}`,
                                }))}
                                value={selectedFilter}
                                onChange={handleFilterChange}
                            />
                        </Box>

                        {/* Danh sách sách */}
                        <Grid container spacing={2} sx={{ p: "18px 15px" }}>
                            {currentBooks.map((book) => (
                                <Grid key={book._id} size={{ xs: 6, sm: 4, md: 3 }}>
                                    <BookCard
                                        book={book}
                                        onClick={() => console.log("Click", book.title)}
                                    />
                                </Grid>
                            ))}
                        </Grid>

                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                        />
                    </Box>
                </Grid>
            </Grid>
        </Container >
    );
};

export default ProductCategoryPage;
