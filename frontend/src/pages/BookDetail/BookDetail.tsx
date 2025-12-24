import { Box, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import Breadcrumbs from "../../components/common/Breadcrumbs/Breadcrumbs";
import BookDetailLayout from "../../components/common/BookDetail/BookDetailLayout";
import BookDescriptionLayout from "../../components/common/BookDetail/BookDescriptionLayout";
import BookCarouselNoTitle from "../../components/common/BookCarouselNoTitle/BookCarouselNoTitle";

import { bookService } from "../../services/bookService";
import type { Book } from "../../types/Book";
import { useAuth } from "../../hooks/useAuth";

type ApiBook = any;

export default function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [relatedBooks, setRelatedBooks] = useState<Book[]>([]);
  const [bestSellingBooks, setBestSellingBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        /* ================= FETCH BOOK ================= */
        const res = await bookService.getById(id);
        const raw: ApiBook = res.data;

        /* ===== SAFE OBJECT EXTRACT ===== */
        const authorObj =
          raw.authorId && typeof raw.authorId === "object"
            ? raw.authorId
            : null;

        const publisherObj =
          raw.publisherId && typeof raw.publisherId === "object"
            ? raw.publisherId
            : null;

        const bookTypeObj =
          raw.bookTypeId && typeof raw.bookTypeId === "object"
            ? raw.bookTypeId
            : null;

        /* ===== LƯU RIÊNG NAME (DÙNG CHO RELATED) ===== */
        const bookTypeName =
          bookTypeObj && bookTypeObj.name ? bookTypeObj.name : null;

        /* ================= MAP BOOK ================= */
        const mappedBook: Book = {
          _id: raw._id,
          title: raw.title,
          language: raw.language,

          bookTypeId: bookTypeObj?._id ?? raw.bookTypeId,
          publisherId: publisherObj?._id ?? raw.publisherId,
          authorId: authorObj?._id ?? raw.authorId,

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
          soldCount: raw.soldCount ?? 0,

          author: authorObj
            ? {
                _id: authorObj._id,
                firstName: authorObj.firstName,
                lastName: authorObj.lastName,
                fullName: `${authorObj.firstName} ${authorObj.lastName}`,
              }
            : undefined,

          publisher: publisherObj
            ? {
                _id: publisherObj._id,
                name: publisherObj.name,
              }
            : undefined,

          /* ===== BOOK TYPE CHỈ TẠO KHI CÓ SLUG (CHO BREADCRUMB) ===== */
          bookType:
            bookTypeObj && bookTypeObj.slug
              ? {
                  _id: bookTypeObj._id,
                  name: bookTypeObj.name,
                  slug: bookTypeObj.slug,
                }
              : undefined,
        };

        setBook(mappedBook);

        /* ================= RELATED BOOKS ================= */
        if (bookTypeName) {
          const relatedRes = await bookService.get(
            0,
            8,
            { bookTypeName },
            "-createdAt"
          );

          if (relatedRes?.success && Array.isArray(relatedRes.data)) {
            setRelatedBooks(
              relatedRes.data.filter(
                (b: Book) => b._id !== mappedBook._id
              )
            );
          } else {
            setRelatedBooks([]);
          }
        } else {
          setRelatedBooks([]);
        }

        /* ================= BEST SELLING ================= */
        const bestSellingRes = await bookService.get(0, 12, {
          minQuantity: 1,
        });

        if (bestSellingRes?.success && Array.isArray(bestSellingRes.data)) {
          const sorted = [...bestSellingRes.data]
            .sort(
              (a: Book, b: Book) =>
                (b.soldCount ?? 0) - (a.soldCount ?? 0)
            )
            .slice(0, 12);

          setBestSellingBooks(sorted);
        } else {
          setBestSellingBooks([]);
        }
      } catch (error) {
        console.error("❌ Lỗi tải chi tiết sách:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  /* ================= LOADING ================= */
  if (loading || !book) {
    return (
      <Box sx={{ py: 10, textAlign: "center" }}>
        <Typography>Đang tải dữ liệu sách...</Typography>
      </Box>
    );
  }

  /* ================= BREADCRUMB ================= */
  const breadcrumbItems: { label: string; to?: string }[] = [];

  if (book.bookType?.slug) {
    breadcrumbItems.push({
      label: book.bookType.name,
      to: `/products/${book.bookType.slug}`,
    });
  }

  breadcrumbItems.push({ label: book.title });

  /* ================= RENDER ================= */
  return (
    <Box sx={{ bgcolor: "#f8f9fa", minHeight: "100vh", py: { xs: 4, md: 6 } }}>
      <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 3 } }}>
        {/* Breadcrumb */}
        <Breadcrumbs items={breadcrumbItems} sx={{ mb: 3 }} />

        <BookDetailLayout
          images={[book.coverImageUrl, ...(book.reviewImageUrls ?? [])]}
          book={book}
        />

        <BookDescriptionLayout
          book={book}
          bestSellingBooks={bestSellingBooks}
          accountId={user?._id}
        />

        {relatedBooks.length > 0 && (
          <Box sx={{ mt: 6, mb: 10 }}>
            <BookCarouselNoTitle books={relatedBooks} />
          </Box>
        )}
      </Box>
    </Box>
  );
}
