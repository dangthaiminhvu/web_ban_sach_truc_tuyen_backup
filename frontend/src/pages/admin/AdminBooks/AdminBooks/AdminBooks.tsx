import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";
import { Filter, Plus, Trash2, X } from "lucide-react";
import type { Book } from "../../../../types/Book";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import BookAddModal from "../components/BookAddModal/BookAddModal";
import { bookService } from "../../../../services/bookService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";
import type { Author } from "../../../../types/Author";
import { authorService } from "../../../../services/authorService";
import { bookTypeService } from "../../../../services/bookTypeService";
import type { Publisher } from "../../../../types/Publisher";
import type { BookType } from "../../../../types/BookType";
import type { BookCover } from "../../../../types/BookCover";
import { publisherService } from "../../../../services/publisherService";
import { bookCoverService } from "../../../../services/bookCoverService";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminBooks: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [authorFilterSearch, setAuthorFilterSearch] = useState("");
  const [publisherFilterSearch, setPublisherFilterSearch] = useState("");
  const [bookTypeFilterSearch, setBookTypeFilterSearch] = useState("");
  const [bookCoverFilterSearch, setBookCoverFilterSearch] = useState("");

  const [authorLoading, setAuthorLoading] = useState(false);
  const [publisherLoading, setPublisherLoading] = useState(false);
  const [bookTypeLoading, setBookTypeLoading] = useState(false);
  const [bookCoverLoading, setBookCoverLoading] = useState(false);

  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  const [searchValue, setSearchValue] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [publisherFilter, setPublisherFilter] = useState("");
  const [bookTypeFilter, setBookTypeFilter] = useState("");
  const [bookCoverFilter, setBookCoverFilter] = useState("");

  // Text filters
  const [languageFilter, setLanguageFilter] = useState("");
  const [translatorFilter, setTranslatorFilter] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");

  // Numeric / range filters
  const [minPageNumber, setMinPageNumber] = useState<number | "">("");
  const [maxPageNumber, setMaxPageNumber] = useState<number | "">("");

  const [minWeight, setMinWeight] = useState<number | "">("");
  const [maxWeight, setMaxWeight] = useState<number | "">("");

  const [minPrice, setMinPrice] = useState<number | "">("");
  const [maxPrice, setMaxPrice] = useState<number | "">("");

  const [minOldPrice, setMinOldPrice] = useState<number | "">("");
  const [maxOldPrice, setMaxOldPrice] = useState<number | "">("");

  const [minDiscount, setMinDiscount] = useState<number | "">("");
  const [maxDiscount, setMaxDiscount] = useState<number | "">("");

  const [minAverageRating, setMinAverageRating] = useState<number | "">("");
  const [maxAverageRating, setMaxAverageRating] = useState<number | "">("");

  const [minQuantity, setMinQuantity] = useState<number | "">("");
  const [maxQuantity, setMaxQuantity] = useState<number | "">("");

  const [minSoldCount, setMinSoldCount] = useState<number | "">("");
  const [maxSoldCount, setMaxSoldCount] = useState<number | "">("");

  // 1. Debounce cho Search chính
  const debouncedSearch = useDebounce(searchValue, 400);

  // 2. Debounce cho Filter Drawer (Autocomplete inputs)
  const debouncedAuthorFilterSearch = useDebounce(authorFilterSearch, 400);
  const debouncedPublisherFilterSearch = useDebounce(
    publisherFilterSearch,
    400
  );
  const debouncedBookTypeFilterSearch = useDebounce(bookTypeFilterSearch, 400);
  const debouncedBookCoverFilterSearch = useDebounce(
    bookCoverFilterSearch,
    400
  );

  // 3. Debounce cho các bộ lọc text/số khác
  const debouncedLanguage = useDebounce(languageFilter, 400);
  const debouncedTranslator = useDebounce(translatorFilter, 400);
  const debouncedSize = useDebounce(sizeFilter, 400);

  const debouncedMinPageNumber = useDebounce(minPageNumber, 400);
  const debouncedMaxPageNumber = useDebounce(maxPageNumber, 400);

  const debouncedMinWeight = useDebounce(minWeight, 400);
  const debouncedMaxWeight = useDebounce(maxWeight, 400);

  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);

  const debouncedMinOldPrice = useDebounce(minOldPrice, 400);
  const debouncedMaxOldPrice = useDebounce(maxOldPrice, 400);

  const debouncedMinDiscount = useDebounce(minDiscount, 400);
  const debouncedMaxDiscount = useDebounce(maxDiscount, 400);

  const debouncedMinAverageRating = useDebounce(minAverageRating, 400);
  const debouncedMaxAverageRating = useDebounce(maxAverageRating, 400);

  const debouncedMinQuantity = useDebounce(minQuantity, 400);
  const debouncedMaxQuantity = useDebounce(maxQuantity, 400);

  const debouncedMinSoldCount = useDebounce(minSoldCount, 400);
  const debouncedMaxSoldCount = useDebounce(maxSoldCount, 400);

  const [editData, setEditData] = useState<Book | null>(null);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [bookTypes, setBookTypes] = useState<BookType[]>([]);
  const [bookCovers, setBookCovers] = useState<BookCover[]>([]);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const fetchAuthors = async () => {
      setAuthorLoading(true);
      try {
        const effectiveSearch =
          debouncedAuthorFilterSearch === authorFilter
            ? undefined
            : debouncedAuthorFilterSearch || undefined;
        const res = await authorService.get(0, 20, {
          search: effectiveSearch,
        });
        setAuthors(res.success ? res.data : []);
      } catch {
        setAuthors([]);
      } finally {
        setAuthorLoading(false);
      }
    };
    fetchAuthors();
  }, [filterDrawerOpen, debouncedAuthorFilterSearch]);

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const fetchPublishers = async () => {
      setPublisherLoading(true);
      try {
        const effectiveSearch =
          debouncedPublisherFilterSearch === publisherFilter
            ? undefined
            : debouncedPublisherFilterSearch || undefined;
        const res = await publisherService.get(0, 20, {
          search: effectiveSearch,
        });
        setPublishers(res.success ? res.data : []);
      } catch {
        setPublishers([]);
      } finally {
        setPublisherLoading(false);
      }
    };
    fetchPublishers();
  }, [filterDrawerOpen, debouncedPublisherFilterSearch]);

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const fetchBookTypes = async () => {
      setBookTypeLoading(true);
      try {
        const effectiveSearch =
          debouncedBookTypeFilterSearch === bookTypeFilter
            ? undefined
            : debouncedBookTypeFilterSearch || undefined;
        const res = await bookTypeService.get(0, 20, {
          search: effectiveSearch,
        });
        setBookTypes(res.success ? res.data : []);
      } catch {
        setBookTypes([]);
      } finally {
        setBookTypeLoading(false);
      }
    };
    fetchBookTypes();
  }, [filterDrawerOpen, debouncedBookTypeFilterSearch]);

  useEffect(() => {
    if (!filterDrawerOpen) return;
    const fetchBookCovers = async () => {
      setBookCoverLoading(true);
      try {
        const effectiveSearch =
          debouncedBookCoverFilterSearch === bookCoverFilter
            ? undefined
            : debouncedBookCoverFilterSearch || undefined;
        const res = await bookCoverService.get(0, 20, {
          search: effectiveSearch,
        });
        setBookCovers(res.success ? res.data : []);
      } catch {
        setBookCovers([]);
      } finally {
        setBookCoverLoading(false);
      }
    };
    fetchBookCovers();
  }, [filterDrawerOpen, debouncedBookCoverFilterSearch]);

  /** Lấy danh sách sách */
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await bookService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        authorName: authorFilter ? authorFilter.trim() : undefined,
        bookTypeName: bookTypeFilter ? bookTypeFilter.trim() : undefined,
        publisherName: publisherFilter || undefined,
        bookCoverName: bookCoverFilter || undefined,
        language: debouncedLanguage || undefined,
        translator: debouncedTranslator || undefined,
        size: debouncedSize || undefined,
        minPageNumber: debouncedMinPageNumber || undefined,
        maxPageNumber: debouncedMaxPageNumber || undefined,
        minWeight: debouncedMinWeight || undefined,
        maxWeight: debouncedMaxWeight || undefined,
        minPrice: debouncedMinPrice || undefined,
        maxPrice: debouncedMaxPrice || undefined,
        minOldPrice: debouncedMinOldPrice || undefined,
        maxOldPrice: debouncedMaxOldPrice || undefined,
        minDiscount: debouncedMinDiscount || undefined,
        maxDiscount: debouncedMaxDiscount || undefined,
        minAverageRating: debouncedMinAverageRating || undefined,
        maxAverageRating: debouncedMaxAverageRating || undefined,
        minQuantity: debouncedMinQuantity || undefined,
        maxQuantity: debouncedMaxQuantity || undefined,
        minSoldCount: debouncedMinSoldCount || undefined,
        maxSoldCount: debouncedMaxSoldCount || undefined,
      });

      if (res.success) {
        const mappedBooks: Book[] = res.data.map((b) => ({
          ...b,
          bookType: b.bookType || undefined,
          publisher: b.publisher || undefined,
          author: b.author || undefined,
          bookCover: b.bookCover || undefined,
        }));

        setBooks(mappedBooks);

        // Add editData to options if editing and not in list
        if (editData) {
          if (
            editData.author &&
            !authors.some(
              (a) =>
                `${a.firstName} ${a.lastName}` ===
                `${editData.author?.firstName} ${editData.author?.lastName}`
            )
          ) {
            const author = editData.author;
            setAuthors((prev) => [...prev, author]);
          }
          if (
            editData.publisher &&
            !publishers.some((p) => p.name === editData.publisher?.name)
          ) {
            const publisher = editData.publisher;
            setPublishers((prev) => [...prev, publisher]);
          }
          if (
            editData.bookType &&
            !bookTypes.some((bt) => bt.name === editData.bookType?.name)
          ) {
            const bookType = editData.bookType;
            setBookTypes((prev) => [...prev, bookType]);
          }
          if (
            editData.bookCover &&
            !bookCovers.some((bc) => bc.name === editData.bookCover?.name)
          ) {
            const bookCover = editData.bookCover;
            setBookCovers((prev) => [...prev, bookCover]);
          }
        }

        setTotalCount(res.totalCount);
      } else {
        console.warn("Không tải được sách:", res.data);
      }
    } catch (err: any) {
      console.error("Lỗi khi tải danh sách sách:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách sách."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(0); // reset về trang đầu khi filter thay đổi
  }, [
    pageSize,
    debouncedSearch,
    authorFilter,
    publisherFilter,
    bookTypeFilter,
    bookCoverFilter,
    debouncedLanguage,
    debouncedTranslator,
    debouncedSize,
    debouncedMinPageNumber,
    debouncedMaxPageNumber,
    debouncedMinWeight,
    debouncedMaxWeight,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinOldPrice,
    debouncedMaxOldPrice,
    debouncedMinDiscount,
    debouncedMaxDiscount,
    debouncedMinAverageRating,
    debouncedMaxAverageRating,
    debouncedMinQuantity,
    debouncedMaxQuantity,
    debouncedMinSoldCount,
    debouncedMaxSoldCount,
  ]);

  useEffect(() => {
    fetchBooks();
  }, [
    page,
    pageSize,
    debouncedSearch,
    authorFilter,
    publisherFilter,
    bookTypeFilter,
    bookCoverFilter,
    debouncedLanguage,
    debouncedTranslator,
    debouncedSize,
    debouncedMinPageNumber,
    debouncedMaxPageNumber,
    debouncedMinWeight,
    debouncedMaxWeight,
    debouncedMinPrice,
    debouncedMaxPrice,
    debouncedMinOldPrice,
    debouncedMaxOldPrice,
    debouncedMinDiscount,
    debouncedMaxDiscount,
    debouncedMinAverageRating,
    debouncedMaxAverageRating,
    debouncedMinQuantity,
    debouncedMaxQuantity,
    debouncedMinSoldCount,
    debouncedMaxSoldCount,
  ]);

  /** Mở modal thêm mới */
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  /** Mở modal chỉnh sửa */
  const handleEdit = (row: Book) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize);
  };

  /** Xóa sách */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các sách đã chọn?")) return;
    try {
      await Promise.all(selectedIds.map((id) => bookService.delete(id)));

      const deletedCount = selectedIds.length;
      setBooks((prev) => prev.filter((b) => !selectedIds.includes(b._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} sách.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa sách:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  /** Xóa một filter */
  const handleRemoveFilter = (filterKey: string) => {
    switch (filterKey) {
      case "search":
        setSearchValue("");
        break;
      case "author":
        setAuthorFilter("");
        break;
      case "publisher":
        setPublisherFilter("");
        break;
      case "bookType":
        setBookTypeFilter("");
        break;
      case "bookCover":
        setBookCoverFilter("");
        break;
      case "language":
        setLanguageFilter("");
        break;
      case "translator":
        setTranslatorFilter("");
        break;
      case "size":
        setSizeFilter("");
        break;
      case "pageNumber":
        setMinPageNumber("");
        setMaxPageNumber("");
        break;
      case "weight":
        setMinWeight("");
        setMaxWeight("");
        break;
      case "price":
        setMinPrice("");
        setMaxPrice("");
        break;
      case "oldPrice":
        setMinOldPrice("");
        setMaxOldPrice("");
        break;
      case "discount":
        setMinDiscount("");
        setMaxDiscount("");
        break;
      case "rating":
        setMinAverageRating("");
        setMaxAverageRating("");
        break;
      case "quantity":
        setMinQuantity("");
        setMaxQuantity("");
        break;
      case "soldCount":
        setMinSoldCount("");
        setMaxSoldCount("");
        break;
      default:
        break;
    }
  };

  /** Reset tất cả filters */
  const handleResetFilters = () => {
    setSearchValue("");
    setAuthorFilter("");
    setPublisherFilter("");
    setBookTypeFilter("");
    setBookCoverFilter("");
    setLanguageFilter("");
    setTranslatorFilter("");
    setSizeFilter("");
    setMinPageNumber("");
    setMaxPageNumber("");
    setMinWeight("");
    setMaxWeight("");
    setMinPrice("");
    setMaxPrice("");
    setMinOldPrice("");
    setMaxOldPrice("");
    setMinDiscount("");
    setMaxDiscount("");
    setMinAverageRating("");
    setMaxAverageRating("");
    setMinQuantity("");
    setMaxQuantity("");
    setMinSoldCount("");
    setMaxSoldCount("");
    setAuthorFilterSearch("");
    setPublisherFilterSearch("");
    setBookTypeFilterSearch("");
    setBookCoverFilterSearch("");
  };

  /** Lấy danh sách active filters để hiển thị Chips */
  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (authorFilter)
      filters.push({ key: "author", label: `Tác giả: ${authorFilter}` });
    if (publisherFilter)
      filters.push({ key: "publisher", label: `NXB: ${publisherFilter}` });
    if (bookTypeFilter)
      filters.push({ key: "bookType", label: `Thể loại: ${bookTypeFilter}` });
    if (bookCoverFilter)
      filters.push({ key: "bookCover", label: `Loại bìa: ${bookCoverFilter}` });
    if (languageFilter)
      filters.push({ key: "language", label: `Ngôn ngữ: ${languageFilter}` });
    if (translatorFilter)
      filters.push({
        key: "translator",
        label: `Dịch giả: ${translatorFilter}`,
      });
    if (sizeFilter)
      filters.push({ key: "size", label: `Kích thước: ${sizeFilter}` });
    if (minPageNumber || maxPageNumber) {
      filters.push({
        key: "pageNumber",
        label: `Trang: ${minPageNumber || "0"}-${maxPageNumber || "∞"}`,
      });
    }
    if (minWeight || maxWeight) {
      filters.push({
        key: "weight",
        label: `Trọng lượng: ${minWeight || "0"}-${maxWeight || "∞"} g`,
      });
    }
    if (minPrice || maxPrice) {
      filters.push({
        key: "price",
        label: `Giá: ${minPrice || "0"}-${maxPrice || "∞"}₫`,
      });
    }
    if (minOldPrice || maxOldPrice) {
      filters.push({
        key: "oldPrice",
        label: `Giá gốc: ${minOldPrice || "0"}-${maxOldPrice || "∞"}₫`,
      });
    }
    if (minDiscount || maxDiscount) {
      filters.push({
        key: "discount",
        label: `Giảm: ${minDiscount || "0"}-${maxDiscount || "∞"}%`,
      });
    }
    if (minAverageRating || maxAverageRating) {
      filters.push({
        key: "rating",
        label: `Đánh giá: ${minAverageRating || "0"}-${
          maxAverageRating || "5"
        }★`,
      });
    }
    if (minQuantity || maxQuantity) {
      filters.push({
        key: "quantity",
        label: `SL: ${minQuantity || "0"}-${maxQuantity || "∞"}`,
      });
    }
    if (minSoldCount || maxSoldCount) {
      filters.push({
        key: "soldCount",
        label: `Đã bán: ${minSoldCount || "0"}-${maxSoldCount || "∞"}`,
      });
    }
    return filters;
  }, [
    searchValue,
    authorFilter,
    publisherFilter,
    bookTypeFilter,
    bookCoverFilter,
    languageFilter,
    translatorFilter,
    sizeFilter,
    minPageNumber,
    maxPageNumber,
    minWeight,
    maxWeight,
    minPrice,
    maxPrice,
    minOldPrice,
    maxOldPrice,
    minDiscount,
    maxDiscount,
    minAverageRating,
    maxAverageRating,
    minQuantity,
    maxQuantity,
    minSoldCount,
    maxSoldCount,
  ]);

  /** Cấu hình cột - highlight nếu đang filter */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      {
        id: "title",
        label: "Tiêu đề",
        flex: 1,
      },
      {
        id: "language",
        label: "Ngôn ngữ",
        flex: 1,
      },
      {
        id: "author",
        label: "Tác giả",
        flex: 1,
        renderCell: (params) =>
          params.row.author?.firstName + " " + params.row.author?.lastName,
      },
      {
        id: "translator",
        label: "Dịch giả",
        flex: 1,
      },
      {
        id: "publisher",
        label: "NXB",
        flex: 1,
        renderCell: (params) => params.row.publisher?.name,
      },
      {
        id: "bookType",
        label: "Thể loại",
        flex: 1,
        renderCell: (params) => params.row.bookType?.name,
      },
      {
        id: "size",
        label: "Kích thước (cm x cm)",
        flex: 1,
      },
      {
        id: "pageNumber",
        label: "Số trang",
        flex: 1,
        align: "right" as const,
      },
      {
        id: "weight",
        label: "Trọng lượng (g)",
        flex: 1,
        align: "right" as const,
      },
      {
        id: "bookCover",
        label: "Loại bìa",
        flex: 1,
        renderCell: (params) => params.row.bookCover?.name,
      },
      {
        id: "coverImageUrl",
        label: "Ảnh bìa",
        renderCell: (params) =>
          params.row.coverImageUrl ? (
            <img
              src={params.row.coverImageUrl}
              alt={params.row.title}
              style={{ width: 50, height: 70, objectFit: "cover" }}
            />
          ) : null,
        sortable: false,
        filterable: false,
      },
      {
        id: "reviewImageUrls",
        label: "Ảnh review",
        renderCell: (params) =>
          params.row.reviewImageUrls?.length ? (
            <span>{params.row.reviewImageUrls.length} ảnh</span>
          ) : (
            "-"
          ),
        sortable: false,
      },
      { id: "description", label: "Mô tả", flex: 2 },
      {
        id: "tags",
        label: "Tag",
        flex: 1,
        renderCell: (params) => params.row.tags?.join(" ") || "-",
      },
      {
        id: "averageRating",
        label: "Đánh giá TB",
        flex: 1,
        align: "right" as const,
      },
      {
        id: "price",
        label: "Giá hiện tại (VNĐ)",
        flex: 1,
        align: "right" as const,
        renderCell: (params) => params.row.price.toLocaleString() + "₫",
      },
      {
        id: "oldPrice",
        label: "Giá gốc (VNĐ)",
        flex: 1,
        align: "right" as const,
        renderCell: (params) => params.row.oldPrice?.toLocaleString() + "₫",
      },
      {
        id: "discount",
        label: "% Giảm giá",
        flex: 1,
        align: "right" as const,
        renderCell: (params) =>
          params.row.discount ? `${params.row.discount}%` : "-",
      },
      {
        id: "quantity",
        label: "Số lượng",
        flex: 1,
        align: "right" as const,
      },
    ];

    if (can("books", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main,
            }}
          />
        ),
      });
    }

    return baseColumns;
  }, [
    can,
    searchValue,
    authorFilter,
    publisherFilter,
    bookTypeFilter,
    bookCoverFilter,
    languageFilter,
    translatorFilter,
    sizeFilter,
    minPageNumber,
    maxPageNumber,
    minWeight,
    maxWeight,
    minPrice,
    maxPrice,
    minOldPrice,
    maxOldPrice,
    minDiscount,
    maxDiscount,
    minAverageRating,
    maxAverageRating,
    minQuantity,
    maxQuantity,
  ]);

  return (
    <Box>
      {/* Tiêu đề + nút thêm */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách sách
        </Typography>

        <Box display="flex" gap={2}>
          {/* 1. Nút thêm sách */}
          {can("books", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }} // Căn độ rộng
            >
              Thêm sách
            </Button>
          )}

          {/* 2. Nút xóa sách (Xóa nhiều) */}
          {can("books", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Xóa sách đã chọn
            </Button>
          )}

          {can("books", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/books/trash")}
              startIcon={<Trash2 size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thùng rác
            </Button>
          )}

          {/* 4. Nút mở Drawer Filter (Giữ nguyên size mặc định) */}
          <Button
            variant="outlined"
            startIcon={<Filter size={20} />}
            onClick={() => {
              setFilterDrawerOpen(true);
              setAuthorFilterSearch("");
              setPublisherFilterSearch("");
              setBookTypeFilterSearch("");
              setBookCoverFilterSearch("");
            }}
          >
            Lọc
          </Button>
        </Box>
      </Box>

      {/* Active Filters */}
      {activeFilters.length > 0 ? (
        <Box
          display="flex"
          gap={1}
          mb={2}
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <Typography
            variant="body2"
            component="span"
            sx={{
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              lineHeight: 1,
            }}
          >
            <Filter fontSize="small" aria-hidden />
          </Typography>

          {activeFilters.map((filter) => (
            <Chip
              key={filter.key}
              label={filter.label}
              onDelete={() => handleRemoveFilter(filter.key)}
              color="primary"
              variant="outlined"
              size="small"
            />
          ))}
          <Button
            size="small"
            variant="text"
            color="error"
            onClick={handleResetFilters}
            sx={{ ml: 1 }}
          >
            Xóa tất cả
          </Button>
        </Box>
      ) : (
        <Box
          display="flex"
          gap={1}
          mb={2}
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <Typography
            variant="body2"
            component="span"
            sx={{
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              lineHeight: 1,
            }}
          >
            <Filter fontSize="small" aria-hidden />
          </Typography>
          <Chip
            label="Chưa lọc"
            color="default"
            variant="outlined"
            size="small"
          />
        </Box>
      )}

      {/* Bảng dữ liệu */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 3 }} />
      ) : (
        <CustomDataGrid
          rows={books}
          columns={columns}
          isLoading={loading}
          getRowId={(row) => row._id}
          onSelectionChange={setSelectedIds}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => {
          setFilterDrawerOpen(false);
          setAuthorFilterSearch("");
          setPublisherFilterSearch("");
          setBookTypeFilterSearch("");
          setBookCoverFilterSearch("");
        }}
      >
        <Box
          sx={{
            width: 400,
            p: 3,
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc
            </Typography>
            <Button
              size="small"
              variant="text"
              onClick={() => {
                setFilterDrawerOpen(false);
                setAuthorFilterSearch("");
                setPublisherFilterSearch("");
                setBookTypeFilterSearch("");
                setBookCoverFilterSearch("");
              }}
              sx={{ minWidth: "auto" }}
            >
              <X size={20} />
            </Button>
          </Box>

          <TextField
            label="Tìm theo tiêu đề hoặc tag"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            placeholder="Nhập từ khóa..."
          />

          {/* Autocomplete Filters */}
          <Autocomplete
            size="small"
            options={authors}
            getOptionLabel={(option) => option.fullName?.trim() || ""}
            value={
              authors.find((a) => a.fullName?.trim() === authorFilter) || null
            }
            onChange={(_, newValue) => {
              setAuthorFilter(newValue?.fullName?.trim() || "");
            }}
            onInputChange={(_, newInputValue) => {
              setAuthorFilterSearch(newInputValue);
            }}
            inputValue={authorFilterSearch} // ADDED: Control inputValue
            loading={authorLoading}
            noOptionsText={
              authorLoading ? "Đang tìm..." : "Không tìm thấy tác giả"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Tác giả"
                placeholder="Tìm tên tác giả..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {authorLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <Autocomplete
            size="small"
            options={publishers}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            value={publishers.find((p) => p.name === publisherFilter) || null}
            onChange={(_, newValue) =>
              setPublisherFilter(
                typeof newValue === "string" ? newValue : newValue?.name ?? ""
              )
            }
            onInputChange={(_, newInputValue) =>
              setPublisherFilterSearch(newInputValue)
            }
            inputValue={publisherFilterSearch} // ADDED: Control inputValue
            loading={publisherLoading}
            noOptionsText={
              publisherLoading ? "Đang tìm..." : "Không tìm thấy NXB"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Nhà xuất bản"
                placeholder="Tìm tên NXB..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {publisherLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            slotProps={{
              paper: { sx: { overflow: "visible", maxHeight: "none" } },
              listbox: { sx: { maxHeight: 4 * 40, overflow: "auto" } },
            }}
          />

          <Autocomplete
            size="small"
            options={bookTypes}
            getOptionLabel={(option) => option.name}
            value={bookTypes.find((bt) => bt.name === bookTypeFilter) || null}
            onChange={(_, newValue) => {
              setBookTypeFilter(newValue?.name || "");
            }}
            onInputChange={(_, newInputValue) =>
              setBookTypeFilterSearch(newInputValue)
            }
            inputValue={bookTypeFilterSearch} // ADDED: Control inputValue for thể loại
            loading={bookTypeLoading}
            noOptionsText={
              bookTypeLoading ? "Đang tìm..." : "Không tìm thấy thể loại"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Thể loại"
                placeholder="Tìm tên thể loại..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {bookTypeLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
          />

          <Autocomplete
            size="small"
            options={bookCovers}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            value={bookCovers.find((p) => p.name === bookCoverFilter) || null}
            onChange={(_, newValue) =>
              setBookCoverFilter(
                typeof newValue === "string" ? newValue : newValue?.name ?? ""
              )
            }
            onInputChange={(_, newInputValue) =>
              setBookCoverFilterSearch(newInputValue)
            }
            inputValue={bookCoverFilterSearch} // ADDED: Control inputValue
            loading={bookCoverLoading}
            noOptionsText={
              bookCoverLoading ? "Đang tìm..." : "Không tìm thấy loại bìa"
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Loại bìa"
                placeholder="Tìm loại bìa..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {bookCoverLoading && (
                        <CircularProgress color="inherit" size={20} />
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            slotProps={{
              paper: { sx: { overflow: "visible", maxHeight: "none" } },
              listbox: { sx: { maxHeight: 4 * 40, overflow: "auto" } },
            }}
          />

          {/* Text Filters: Language, Translator, Size */}
          <TextField
            label="Ngôn ngữ"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            size="small"
            placeholder="VD: Tiếng Việt, English"
          />

          <TextField
            label="Dịch giả"
            value={translatorFilter}
            onChange={(e) => setTranslatorFilter(e.target.value)}
            size="small"
            placeholder="Nhập tên dịch giả"
          />

          <TextField
            label="Kích thước"
            value={sizeFilter}
            onChange={(e) => setSizeFilter(e.target.value)}
            size="small"
            placeholder="VD: 20x30"
          />

          {/* Numeric Range Filters */}
          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Số trang
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minPageNumber}
              onChange={(e) =>
                setMinPageNumber(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxPageNumber}
              onChange={(e) =>
                setMaxPageNumber(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Trọng lượng (grams)
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minWeight}
              onChange={(e) =>
                setMinWeight(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxWeight}
              onChange={(e) =>
                setMaxWeight(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Giá hiện tại (VNĐ)
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minPrice}
              onChange={(e) =>
                setMinPrice(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxPrice}
              onChange={(e) =>
                setMaxPrice(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Giá gốc (VNĐ)
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minOldPrice}
              onChange={(e) =>
                setMinOldPrice(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxOldPrice}
              onChange={(e) =>
                setMaxOldPrice(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            % Giảm giá
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minDiscount}
              onChange={(e) =>
                setMinDiscount(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxDiscount}
              onChange={(e) =>
                setMaxDiscount(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Đánh giá trung bình
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              inputProps={{ step: "0.1", min: "0", max: "5" }}
              value={minAverageRating}
              onChange={(e) =>
                setMinAverageRating(
                  e.target.value === "" ? "" : parseFloat(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              inputProps={{ step: "0.1", min: "0", max: "5" }}
              value={maxAverageRating}
              onChange={(e) =>
                setMaxAverageRating(
                  e.target.value === "" ? "" : parseFloat(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Số lượng
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minQuantity}
              onChange={(e) =>
                setMinQuantity(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxQuantity}
              onChange={(e) =>
                setMaxQuantity(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight="600" sx={{ mt: 2 }}>
            Số lượng đã bán
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              label="Tối thiểu"
              type="number"
              value={minSoldCount}
              onChange={(e) =>
                setMinSoldCount(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
            <TextField
              label="Tối đa"
              type="number"
              value={maxSoldCount}
              onChange={(e) =>
                setMaxSoldCount(
                  e.target.value === "" ? "" : parseInt(e.target.value)
                )
              }
              size="small"
              sx={{ flex: 1 }}
            />
          </Box>

          {/* Action Buttons */}
          <Box display="flex" gap={1} sx={{ mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              fullWidth
              onClick={() => {
                setFilterDrawerOpen(false);
                setAuthorFilterSearch("");
                setPublisherFilterSearch("");
                setBookTypeFilterSearch("");
                setBookCoverFilterSearch("");
              }}
            >
              Áp dụng
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              fullWidth
              onClick={handleResetFilters}
            >
              Xóa tất cả
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* Modal thêm/sửa sách */}
      <BookAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBooks();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminBooks;
