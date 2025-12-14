import { Box, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import BookDetailLayout from "../../components/common/BookDetail/BookDetailLayout";
import BookDescriptionLayout from "../../components/common/BookDetail/BookDescriptionLayout";


import { bookService } from "../../services/bookService";
import type { Book } from "../../types/Book";
import BookCarouselNoTitle from "../../components/common/BookCarouselNoTitle/BookCarouselNoTitle";

export default function BookDetail() {
    const { id } = useParams<{ id: string }>();

    const [book, setBook] = useState<Book | null>(null);
    const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
    const [bestSellingBooks, setBestSellingBooks] = useState<Book[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;

        const fetchData = async () => {
            try {
                setLoading(true);

                const res = await bookService.getById(id);
                const raw: any = res.data;

                const mappedBook: Book = {
                    _id: raw._id,
                    title: raw.title,
                    language: raw.language,
                    bookTypeId: raw.bookTypeId?._id || raw.bookTypeId,
                    publisherId: raw.publisherId?._id || raw.publisherId,
                    authorId: raw.authorId?._id || raw.authorId,
                    translator: raw.translator,
                    description: raw.description,
                    size: raw.size,
                    pageNumber: raw.pageNumber,
                    weight: raw.weight,
                    bookCoverId: raw.bookCoverId,
                    coverImageUrl: raw.coverImageUrl,
                    reviewImageUrls: raw.reviewImageUrls ?? [],
                    averageRating: raw.averageRating ?? 0,
                    tags: raw.tags ?? [],
                    quantity: raw.quantity ?? 0,
                    price: raw.price ?? 0,
                    oldPrice: raw.oldPrice,
                    discount: raw.discount,

                    author:
                        raw.authorId && typeof raw.authorId === "object"
                            ? {
                                _id: raw.authorId._id,
                                firstName: raw.authorId.firstName,
                                lastName: raw.authorId.lastName,
                                fullName: `${raw.authorId.firstName} ${raw.authorId.lastName}`,
                            }
                            : undefined,

                    publisher:
                        raw.publisherId && typeof raw.publisherId === "object"
                            ? {
                                _id: raw.publisherId._id,
                                name: raw.publisherId.name,
                            }
                            : undefined,

                    bookType:
                        raw.bookTypeId && typeof raw.bookTypeId === "object"
                            ? {
                                _id: raw.bookTypeId._id,
                                name: raw.bookTypeId.name,
                                slug: raw.bookTypeId.slug,
                            }
                            : undefined,
                };

                setBook(mappedBook);

                // Sản phẩm liên quan theo bookType
                if (mappedBook.bookType?.slug) {
                    const relatedRes = await bookService.getByType(
                        mappedBook.bookType.slug,
                        "latest",
                        8
                    );

                    setRelatedBooks(
                        relatedRes.data.filter((b: Book) => b._id !== mappedBook._id)
                    );
                }

                // Sách bán chạy
                const bestSellingRes = await bookService.get(0, 8, { minQuantity: 1 });

                const sortedBestSelling = [...bestSellingRes.data]
                    .sort((a: Book, b: Book) => (b.soldCount ?? 0) - (a.soldCount ?? 0))
                    .slice(0, 12);

                setBestSellingBooks(sortedBestSelling);
            } catch (error) {
                console.error(" Lỗi tải trang chi tiết sách:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading || !book) {
        return (
            <Box sx={{ py: 10, textAlign: "center" }}>
                <Typography>Đang tải dữ liệu sách...</Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ bgcolor: "#f8f9fa", minHeight: "100vh", py: { xs: 4, md: 6 } }}>
            <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 } }}>
                <Typography variant="body2" color="text.secondary" mb={3}>
                    Trang chủ › TẤT CẢ SẢN PHẨM › {book.title}
                </Typography>

                <BookDetailLayout
                    images={[book.coverImageUrl, ...(book.reviewImageUrls ?? [])]}
                    book={book}
                />

                <BookDescriptionLayout book={book} bestSellingBooks={bestSellingBooks} />

                <Box sx={{ mt: 6, mb: 10 }}>
                    <BookCarouselNoTitle books={relatedBooks} />
                </Box>
            </Box>
        </Box>
    );
}