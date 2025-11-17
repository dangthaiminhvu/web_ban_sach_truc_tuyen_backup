import { Box, Breadcrumbs, Button, Typography, Grid, Tabs, Tab, Checkbox, FormControlLabel, Container, Divider } from "@mui/material";
import { Link as RouterLink, useParams } from "react-router-dom";
import { useState } from "react";
import BookCard from "../../components/common/BookCard/BookCard";
import type { Book } from "../../types/Book";
import testProductImage from "../../assets/test_product.png";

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

// Helper function để extract categoryKey từ path
const getCategoryKeyFromPath = (path: string): string | null => {
    const match = path.match(/^\/products\/([^\/]+)$/);
    return match ? match[1] : null;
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
const filterTabs = [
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
    coverImageUrl: testProductImage, // Sử dụng ảnh đã import từ assets
    reviewImageUrls: [],
    averageRating: 4.2 + (i % 3) * 0.1,
    tag: i % 2 === 0 ? "Bán chạy" : "Mới",
    quantity: 10 + i,
    price: 48000 + i * 1000,
    oldPrice: 60000 + i * 1000,
    discount: 20,
}));

const ProductCategoryPage = () => {
    const { category, subCategory } = useParams();
    const categoryInfo = category ? categories[category] : undefined;
    const subCategoryInfo = subCategory ? categoryInfo?.subCategories?.[subCategory] : undefined;

    const [selectedFilter, setSelectedFilter] = useState<string>("new");
    const [selectedPublishers, setSelectedPublishers] = useState<string[]>([]);
    const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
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
    const currentPath = subCategory ? `/products/${category}/${subCategory}` : `/products/${category}`;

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
            <Breadcrumbs sx={{ mb: 2 }}>
                <Button component={RouterLink} to="/" size="small" sx={{ textTransform: "none" }}>
                    <Typography color="text.primary">Trang chủ</Typography>
                </Button>
                <Button component={RouterLink} to="/products" size="small" sx={{ textTransform: "none" }}>
                    <Typography color="text.primary">Danh mục</Typography>
                </Button>
                {/* Hiển thị tên category nếu đang ở trang category */}
                {category && <Button component={RouterLink} to={`/products/${category}`} size="small" sx={{ textTransform: "none" }}>
                    <Typography color="text.secondary">{categoryInfo.label}</Typography>
                </Button>}
                {/* Chỉ hiển thị sub category tương ứng nếu đang ở trang sub category */}
                {subCategory && subCategoryInfo && (
                    <Button component={RouterLink} to={`/products/${category}/${subCategory}`} size="small" sx={{ textTransform: "none" }}>
                        <Typography color="text.secondary">{subCategoryInfo.label}</Typography>
                    </Button>
                )}
            </Breadcrumbs>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 3 }}>
                    {/* Danh mục sản phẩm */}
                    <Box sx={{ mb: 2 }}>
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "center",
                                backgroundColor: "#D3D3D3",
                                borderRadius: "6px 6px 0 0",
                            }}
                        >
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 700,
                                    fontSize: 16,
                                    padding: 1,
                                }}
                            >
                                DANH MỤC SẢN PHẨM
                            </Typography>
                        </Box>
                        <Box sx={{ backgroundColor: "#ffffff", borderRadius: "0 0 6px 6px", p: 2 }}>
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                                {sidebarMenuItems.map((item) => {
                                    const categoryKey = getCategoryKeyFromPath(item.to);
                                    const isActive = item.to === currentPath;
                                    const shouldShowSubCategories = categoryKey && (categoryKey === category || categoryKey === hoveredCategory);
                                    const subCategories = categoryKey ? categories[categoryKey]?.subCategories : undefined;

                                    return (
                                        <Box key={item.to}>
                                            <Button
                                                component={RouterLink}
                                                to={item.to}
                                                onMouseEnter={() => categoryKey && setHoveredCategory(categoryKey)}
                                                onMouseLeave={() => {
                                                    if (categoryKey !== category) {
                                                        setHoveredCategory(null);
                                                    }
                                                }}
                                                sx={{
                                                    textTransform: "none",
                                                    justifyContent: "flex-start",
                                                    color: isActive ? "primary.main" : "text.primary",
                                                    fontWeight: isActive ? 600 : 400,
                                                    fontSize: 14,
                                                    px: 1.5,
                                                    py: 1,
                                                    width: "100%",
                                                    "&:hover": {
                                                        backgroundColor: "rgba(4, 109, 53, 0.1)",
                                                        color: "primary.main",
                                                    },
                                                }}
                                            >
                                                {item.label}
                                            </Button>
                                            {/* Hiển thị subcategories khi đang ở category đó hoặc khi hover */}
                                            {shouldShowSubCategories && subCategories && (
                                                <Box
                                                    sx={{ pl: 3, display: "flex", flexDirection: "column", gap: 0.5 }}
                                                    onMouseEnter={() => categoryKey && setHoveredCategory(categoryKey)}
                                                    onMouseLeave={() => {
                                                        if (categoryKey !== category) {
                                                            setHoveredCategory(null);
                                                        }
                                                    }}>
                                                    {/* Lấy key và value của subCategories */}
                                                    {Object.entries(subCategories).map(([subKey, subValue]) => {
                                                        const subPath = `/products/${categoryKey}/${subKey}`;
                                                        const isSubActive = subPath === currentPath;
                                                        return (
                                                            <Button
                                                                key={subKey}
                                                                component={RouterLink}
                                                                to={subPath}
                                                                sx={{
                                                                    textTransform: "none",
                                                                    justifyContent: "flex-start",
                                                                    color: isSubActive ? "primary.main" : "text.primary",
                                                                    fontWeight: isSubActive ? 600 : 400,
                                                                    fontSize: 14,
                                                                    minHeight: "auto",
                                                                    "&:hover": {
                                                                        backgroundColor: "rgba(4, 109, 53, 0.08)",
                                                                        color: "primary.main",
                                                                    },
                                                                }}
                                                            >
                                                                {subValue.label}
                                                            </Button>
                                                        );
                                                    })}
                                                </Box>
                                            )
                                            }
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>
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
                                fontWeight: 700,
                                fontSize: 16,
                                padding: 1,
                            }}
                        >
                            LỌC SẢN PHẨM
                        </Typography>
                    </Box>
                    <Box sx={{ backgroundColor: "#ffffff", borderRadius: "0 0 6px 6px", p: 2 }}>
                        {/* NHÀ XUẤT BẢN */}
                        <Typography
                            sx={{
                                fontWeight: 700,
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
                            }}
                        >
                            <Typography
                                variant="h6"
                                sx={{
                                    fontWeight: 700,
                                    color: "primary.main",
                                    textTransform: "uppercase",
                                }}
                            >
                                {title}
                            </Typography>

                            {/* Demo: Tabs filter, sẽ fix sau khi có API */}
                            <Tabs
                                value={selectedFilter}
                                onChange={handleFilterChange}
                                sx={{
                                    minHeight: "auto",
                                    "& .MuiTab-root": {
                                        minHeight: "auto",
                                        padding: "6px 12px",
                                        fontSize: 13,
                                        textTransform: "none",
                                        fontWeight: 500,
                                    },
                                }}
                            >
                                {/* Lấy filter từ query params và chuyển hướng đến trang tương ứng */}
                                {filterTabs.map((tab) => (
                                    <Tab key={tab.value}
                                        label={tab.label}
                                        value={tab.value}
                                        component={RouterLink}
                                        to={`/products/${category}/${subCategory}?sort_by=${tab.value}`}
                                        sx={{
                                            textTransform: "none",
                                            fontSize: 13,
                                            fontWeight: 500,
                                        }}
                                    />
                                ))}
                            </Tabs>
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

                        {/* Demo: Pagination, sẽ fix sau khi có API */}
                        <Box
                            sx={{
                                display: "flex",
                                justifyContent: "flex-end",
                                alignItems: "center",
                                gap: 1,
                                p: "15px",
                            }}
                        >
                            {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map((pageNum) => (
                                <Button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    sx={{
                                        minWidth: "32px",
                                        height: "32px",
                                        backgroundColor: currentPage === pageNum ? "primary.main" : "transparent",
                                        color: currentPage === pageNum ? "#fff" : "text.primary",
                                        border: currentPage === pageNum ? "none" : "1px solid #ddd",
                                        borderRadius: "4px",
                                        fontSize: 14,
                                        fontWeight: currentPage === pageNum ? 600 : 400,
                                        "&:hover": {
                                            backgroundColor: currentPage === pageNum ? "primary.dark" : "rgba(0,0,0,0.04)",
                                        },
                                    }}
                                >
                                    {pageNum}
                                </Button>
                            ))}
                            {totalPages > 3 && currentPage < totalPages && (
                                <>
                                    {currentPage > 3 && <Typography sx={{ px: 1 }}>...</Typography>}
                                    <Button
                                        onClick={() => setCurrentPage(currentPage + 1)}
                                        sx={{
                                            minWidth: "auto",
                                            height: "32px",
                                            padding: "0 12px",
                                            color: "text.primary",
                                            fontSize: 14,
                                            textTransform: "none",
                                            "&:hover": {
                                                backgroundColor: "rgba(0,0,0,0.04)",
                                            },
                                        }}
                                    >
                                        Sau
                                    </Button>
                                </>
                            )}
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </Container >
    );
};

export default ProductCategoryPage;
