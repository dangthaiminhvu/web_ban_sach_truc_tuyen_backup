import { Box, Typography, Grid, Checkbox, FormControlLabel, Container, Divider, CircularProgress } from "@mui/material";
import { useParams, useSearchParams } from "react-router-dom";
import { useState, useMemo, useEffect } from "react";
import BookCard from "../../components/common/BookCard/BookCard";
import type { Book } from "../../types/Book";
import ProductSidebar from "../../components/common/ProductSidebar/ProductSidebar";
import Breadcrumbs, { type BreadcrumbItem } from "../../components/common/Breadcrumbs";
import FilterTabs, { type FilterTabItem } from "./components/FilterTabs";
import Pagination from "../../components/common/Pagination/Pagination";
import { bookService } from "../../services/bookService";
import { bookTypeService } from "../../services/bookTypeService";
import type { BookType } from "../../types/BookType";

// Mock data publishers (TODO: Thay bằng API call sau)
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

const ProductCategoryPage = () => {
    const { category, subCategory } = useParams();
    const [searchParams] = useSearchParams();
    const sortBy = searchParams.get("sort_by") || "new";

    const [categoryInfo, setCategoryInfo] = useState<BookType | null>(null);
    const [subCategoryInfo, setSubCategoryInfo] = useState<BookType | null>(null);
    const [bookTypeTree, setBookTypeTree] = useState<any[]>([]);
    const [books, setBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);

    const [selectedFilter, setSelectedFilter] = useState<string>(sortBy);
    const [selectedPublishers, setSelectedPublishers] = useState<string[]>([]);
    const [selectedPriceRanges, setSelectedPriceRanges] = useState<string[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const booksPerPage = 20;

    // Fetch book type tree để lấy subcategories
    useEffect(() => {
        const fetchTree = async () => {
            try {
                const treeRes = await bookTypeService.getTree();
                if (treeRes.success && Array.isArray(treeRes.data)) {
                    setBookTypeTree(treeRes.data);
                }
            } catch (error) {
                console.error("Lỗi khi fetch book type tree:", error);
            }
        };
        fetchTree();
    }, []);

    // Reset state khi category/subCategory thay đổi
    useEffect(() => {
        // Reset books, pagination và loading khi chuyển category/subCategory
        setBooks([]);
        setCurrentPage(1);
        setTotalCount(0);
        setLoading(true);
    }, [category, subCategory]);

    // Scroll to top
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [category, subCategory, currentPage]);

    // Reset pagination về trang 1 nếu trang hiện tại vượt quá tổng số trang
    useEffect(() => {
        const calculatedTotalPages = Math.ceil(totalCount / booksPerPage);
        if (calculatedTotalPages > 0 && currentPage > calculatedTotalPages && currentPage !== 1) {
            setCurrentPage(1);
        }
    }, [totalCount, booksPerPage, currentPage]);

    // Fetch category info
    useEffect(() => {
        const fetchCategoryInfo = async () => {
            try {
                if (!category) {
                    setCategoryInfo(null);
                    setSubCategoryInfo(null);
                    return;
                }

                const categoryRes = await bookTypeService.getBySlug(category);
                if (categoryRes.success && categoryRes.data) {
                    setCategoryInfo(categoryRes.data);

                    // Fetch subcategory info nếu có
                    if (subCategory) {
                        const subCategoryRes = await bookTypeService.getBySlug(subCategory);
                        setSubCategoryInfo(
                            subCategoryRes.success && subCategoryRes.data ? subCategoryRes.data : null
                        );
                    } else {
                        setSubCategoryInfo(null);
                    }
                } else {
                    setCategoryInfo(null);
                    setSubCategoryInfo(null);
                }   
            } catch (error) {
                console.error("Lỗi khi fetch category info:", error);
                setCategoryInfo(null);
                setSubCategoryInfo(null);
            }
        };

        fetchCategoryInfo();
    }, [category, subCategory]);

    // Helper function để tìm tất cả sách trong một category
    const getAllBooksInCategory = (categorySlug: string, tree: any[]): string[] => {
        const names: string[] = [];

        // Tìm category trong tree
        const findCategory = (nodes: any[]): any => {
            for (const node of nodes) {
                if (node.slug === categorySlug) {
                    return node;
                }
                if (node.children && node.children.length > 0) {
                    const found = findCategory(node.children);
                    if (found) return found;
                }
            }
            return null;
        };

        const addChildren = (children: any[]) => {
            for (const child of children) {
                names.push(child.name);
                if (child.children && child.children.length > 0) {
                    addChildren(child.children);
                }
            }
        };
        const categoryNode = findCategory(tree);
        if (categoryNode) {
            // Thêm tên category cha
            names.push(categoryNode.name);

            // Thêm tên tất cả subcategories
            if (categoryNode.children && categoryNode.children.length > 0) {
                addChildren(categoryNode.children);
            }
        }

        return names;
    };

    // Fetch books - chỉ chạy khi categoryInfo/subCategoryInfo đã được cập nhật đúng, tránh trường hợp fetch nhầm state cũ khi chuyển category nhanh
    useEffect(() => {
        // Không fetch nếu đang loading category info hoặc chưa có category
        if (!category || (category && !categoryInfo)) {
            return;
        }
        if (subCategory && !subCategoryInfo) {
            return;
        }

        fetchBooks();
    }, [category, subCategory, selectedFilter, currentPage, selectedPublishers, selectedPriceRanges, categoryInfo, subCategoryInfo, bookTypeTree]);

    const fetchBooks = async () => {
        // Kiểm tra slug để đảm bảo không fetch với dữ liệu cũ khi chuyển category nhanh
        if (category && categoryInfo?.slug !== category) {
            return; // categoryInfo không khớp với category hiện tại
        }
        if (subCategory && subCategoryInfo?.slug !== subCategory) {
            return; // subCategoryInfo không khớp với subCategory hiện tại
        }

        setLoading(true);
        // Reset books ngay lập tức để tránh hiển thị dữ liệu cũ
        setBooks([]);
        try {
            // Xác định sort
            let sort = "";
            switch (selectedFilter) {
                case "new":
                    sort = "-createdAt";
                    break;
                case "bestseller":
                    sort = "-soldCount";
                    break;
                case "discount":
                    sort = "-discount";
                    break;
                case "highprice":
                    sort = "-price";
                    break;
                default:
                    sort = "-createdAt";
            }

            // Filter theo price ranges
            const priceFilters: any = {};
            if (selectedPriceRanges.length > 0) {
                const priceRange = priceRanges.find((r) => selectedPriceRanges.includes(r.id));
                if (priceRange) {
                    if (priceRange.min > 0) {
                        priceFilters.minPrice = priceRange.min;
                    }
                    if (priceRange.max !== Infinity) {
                        priceFilters.maxPrice = priceRange.max;
                    }
                }
            }

            // Xác định bookTypeNames để filter
            let bookTypeNames: string[] = [];

            if (subCategoryInfo) {
                // Nếu có subCategory, chỉ filter theo subCategory name
                bookTypeNames = [subCategoryInfo.name];
            } else if (categoryInfo && category) {
                // Nếu chỉ có category (không có subCategory), lấy tất cả subcategories
                bookTypeNames = getAllBooksInCategory(category, bookTypeTree);
                // Nếu không tìm thấy trong tree, fallback về category name
                if (bookTypeNames.length === 0) {
                    bookTypeNames = [categoryInfo.name];
                }
            }

            // Nếu không có bookTypeNames, không fetch
            if (bookTypeNames.length === 0) {
                setBooks([]);
                setTotalCount(0);
                setLoading(false);
                return;
            }

            // Fetch books cho từng bookTypeName và merge kết quả
            const allBooksPromises = bookTypeNames.map(async (bookTypeName) => {
                const filters = {
                    ...priceFilters,
                    bookTypeName,
                };

                // Lấy tất cả sách (không pagination) để merge, sau đó sẽ paginate ở frontend
                const response = await bookService.get(
                    0,
                    500, // Lấy nhiều để đảm bảo có đủ dữ liệu
                    filters,
                    sort
                );

                return response.success ? response.data : [];
            });

            const allBooksArrays = await Promise.all(allBooksPromises);

            // Do một cuốn sách có thể có nhiều thể loại và khi call api có thể trả về nhiều lần sách đó,
            // nên ta cần merge để loại bỏ duplicate (dựa trên _id)
            const bookMap = new Map<string, Book>();
            for (const booksArray of allBooksArrays) {
                for (const book of booksArray) {
                    if (!bookMap.has(book._id)) {
                        bookMap.set(book._id, book);
                    }
                }
            }

            // Convert map thành array và sort lại
            let mergedBooks = Array.from(bookMap.values());

            // Sort lại theo sort criteria
            const sortField = sort.startsWith("-") ? sort.substring(1) : sort;
            const sortOrder = sort.startsWith("-") ? -1 : 1;
            mergedBooks.sort((a, b) => {
                const aVal = (a as any)[sortField] || 0;
                const bVal = (b as any)[sortField] || 0;
                return (aVal > bVal ? 1 : aVal < bVal ? -1 : 0) * sortOrder;
            });

            // Tính toán totalPages trước
            const calculatedTotalPages = Math.ceil(mergedBooks.length / booksPerPage);

            // Nếu trang hiện tại vượt quá tổng số trang, sử dụng trang 1
            // (currentPage đã được reset về 1 khi category/subCategory thay đổi)
            const pageToUse = calculatedTotalPages > 0 && currentPage > calculatedTotalPages ? 1 : currentPage;

            setBooks(mergedBooks.slice((pageToUse - 1) * booksPerPage, pageToUse * booksPerPage));
            setTotalCount(mergedBooks.length);
        } catch (error) {
            console.error("Lỗi khi fetch books:", error);
            setBooks([]);
            setTotalCount(0);
        } finally {
            setLoading(false);
        }
    };

    // Tạo breadcrumb items
    const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
        const items: BreadcrumbItem[] = [
            { label: "Danh mục", to: "/products" },
        ];

        // Thêm category nếu có
        if (category && categoryInfo) {
            items.push({
                label: categoryInfo.name,
                to: `/products/${category}`,
            });
        }

        // Thêm subcategory nếu có
        if (subCategory && subCategoryInfo) {
            items.push({
                label: subCategoryInfo.name,
            });
        } else if (category && categoryInfo) {
            // Nếu chỉ có category, đánh dấu nó là item cuối cùng bằng cách xóa to
            items[items.length - 1].to = undefined;
        }

        return items;
    }, [category, subCategory, categoryInfo, subCategoryInfo]);

    const title = subCategoryInfo?.name ?? categoryInfo?.name ?? "Danh mục sản phẩm";
    const totalPages = Math.ceil(totalCount / booksPerPage); // Tính toán tổng số trang

    const handleFilterChange = (_event: React.SyntheticEvent, newValue: string) => {
        setSelectedFilter(newValue);
        setCurrentPage(1); // Reset về trang 1 khi đổi filter
        // Update URL với sort_by param
        const newSearchParams = new URLSearchParams(searchParams);
        newSearchParams.set("sort_by", newValue);
        window.history.replaceState({}, "", `${window.location.pathname}?${newSearchParams.toString()}`);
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

    // Nếu đang loading category info hoặc không có category
    if (loading && !categoryInfo && category) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                    <CircularProgress />
                </Box>
            </Container>
        );
    }

    // Nếu danh mục không tồn tại
    if (category && !categoryInfo) {
        return (
            <Container maxWidth="lg" sx={{ py: 2 }}>
                <Box sx={{ p: 4, textAlign: "center" }}>
                    <Typography variant="h5">Danh mục sản phẩm không tồn tại</Typography>
                </Box>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 2 }}>
            {/* Breadcrumbs */}
            <Breadcrumbs items={breadcrumbItems} />

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 3 }}>
                    {/* Danh mục sản phẩm */}
                    <Box sx={{ mb: 2 }}>
                        <ProductSidebar />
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
                        {loading ? (
                            <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
                                <CircularProgress />
                            </Box>
                        ) : books.length === 0 ? (
                            <Box sx={{ p: 4, textAlign: "center" }}>
                                <Typography variant="body1" color="text.secondary">
                                    Không tìm thấy sách nào
                                </Typography>
                            </Box>
                        ) : (
                            <Grid container spacing={2} sx={{ p: "18px 15px" }}>
                                {books.map((book) => (
                                    <Grid key={book._id} size={{ xs: 6, sm: 4, md: 3 }}>
                                        <BookCard
                                            book={book}
                                            onClick={() => console.log("Click", book.title)}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        )}

                        {/* Pagination */}
                        {totalPages > 0 && (
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                            />
                        )}
                    </Box>
                </Grid>
            </Grid>
        </Container >
    );
};

export default ProductCategoryPage;
