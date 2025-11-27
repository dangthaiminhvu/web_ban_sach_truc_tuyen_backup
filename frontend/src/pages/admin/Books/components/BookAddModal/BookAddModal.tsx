import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  MenuItem,
  Typography,
  CircularProgress,
  Box,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import type { Book } from "../../../../../types/Book";
import type { Author } from "../../../../../types/Author";
import type { Publisher } from "../../../../../types/Publisher";
import type { BookType } from "../../../../../types/BookType";
import type { BookCover } from "../../../../../types/BookCover";
import { bookService } from "../../../../../services/bookService";
import { authorService } from "../../../../../services/authorService";
import { publisherService } from "../../../../../services/publisherService";
import { bookTypeService } from "../../../../../services/bookTypeService.ts";
import { uploadFile } from "../../../../../services/uploadService";
import { bookCoverService } from "../../../../../services/bookCoverService.ts";

interface BookAddModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: Book | null;
}

const BookAddModal: React.FC<BookAddModalProps> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [bookTypes, setBookTypes] = useState<BookType[]>([]);
  const [bookCovers, setBookCovers] = useState<BookCover[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [useDiscountPrice, setUseDiscountPrice] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Book, string>>>({});

  const validate = () => {
    const newErrors: Partial<Record<keyof Book, string>> = {};

    if (!formData.title || formData.title.trim().length < 3) {
      newErrors.title = "Tên sách phải có ít nhất 3 ký tự";
    }
    if (!formData.language) newErrors.language = "Vui lòng nhập ngôn ngữ";
    if (!formData.bookTypeId) newErrors.bookTypeId = "Vui lòng chọn thể loại";
    if (!formData.authorId) newErrors.authorId = "Vui lòng chọn tác giả";
    if (!formData.publisherId)
      newErrors.publisherId = "Vui lòng chọn nhà xuất bản";
    if (!formData.description) newErrors.description = "Vui lòng nhập mô tả";
    if (!formData.size) newErrors.size = "Vui lòng nhập kích thước";
    if (!formData.pageNumber || formData.pageNumber <= 0)
      newErrors.pageNumber = "Số trang phải lớn hơn 0";
    if (!formData.weight || formData.weight <= 0)
      newErrors.weight = "Trọng lượng phải lớn hơn 0";
    if (!formData.bookCoverId) newErrors.bookCoverId = "Vui lòng chọn loại bìa";
    if (!formData.coverImageUrl)
      newErrors.coverImageUrl = "Vui lòng tải ảnh bìa";
    if (formData.averageRating == null || formData.averageRating < 0)
      newErrors.averageRating = "Average rating không hợp lệ";

    if (useDiscountPrice) {
      // Khi dùng giá gốc + giảm giá
      if (!(formData.oldPrice && formData.oldPrice > 0))
        newErrors.oldPrice = "Vui lòng nhập giá gốc hợp lệ";
      if (!(formData.discount && formData.discount > 0))
        newErrors.discount = "Vui lòng nhập giảm giá hợp lệ";
      // Nếu cả price có nhập thì cảnh báo
      if (formData.price && formData.price > 0) {
        newErrors.price =
          "Chỉ được nhập giá gốc + giảm giá, không được nhập giá trực tiếp";
      }
    } else {
      // Khi dùng price bình thường
      if (!(formData.price && formData.price > 0))
        newErrors.price = "Vui lòng nhập giá hợp lệ";
      // Nếu oldPrice hoặc discount có nhập thì cảnh báo
      if ((formData.oldPrice ?? 0) > 0 || (formData.discount ?? 0) > 0) {
        newErrors.oldPrice =
          "Chỉ được nhập giá, không được nhập giá gốc + giảm giá";
        newErrors.discount =
          "Chỉ được nhập giá, không được nhập giá gốc + giảm giá";
      }
    }

    return newErrors;
  };

  const [formData, setFormData] = useState<Partial<Book>>({
    title: "",
    language: "",
    translator: "",
    bookTypeId: "",
    publisherId: "",
    authorId: "",
    description: "",
    size: "",
    pageNumber: 0,
    weight: 0,
    bookCoverId: "",
    coverImageUrl: "",
    reviewImageUrls: [],
    averageRating: 0,
    tag: "",
    quantity: 0,
    price: 0,
    oldPrice: 0,
    discount: 0,
  });

  // Khi mở dialog thì load dữ liệu
  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const [authorsRes, typesRes, publishersRes, coversRes] =
          await Promise.all([
            authorService.getAll(),
            bookTypeService.getAll(),
            publisherService.getAll(),
            bookCoverService.getAll(),
          ]);

        setAuthors(authorsRes.data || []);
        setBookTypes(typesRes.data || []);
        setBookCovers(coversRes.data || []);
        setPublishers(publishersRes.data || []);

        // Nếu có editData thì load vào form
        const formDataDefaults: Partial<Book> = {
          title: "",
          language: "",
          translator: "",
          bookTypeId: "",
          publisherId: "",
          authorId: "",
          description: "",
          size: "",
          pageNumber: 0,
          weight: 0,
          bookCoverId: "",
          coverImageUrl: "",
          reviewImageUrls: [],
          averageRating: 0,
          tag: "",
          quantity: 0,
          price: 0,
          oldPrice: 0,
          discount: 0,
        };

        setFormData({
          ...formDataDefaults,
          ...editData,
          bookTypeId:
            typeof editData?.bookTypeId === "object"
              ? (editData.bookTypeId as any)?._id
              : editData?.bookTypeId || "",
          bookCoverId:
            typeof editData?.bookCoverId === "object"
              ? (editData.bookCoverId as any)._id
              : editData?.bookCoverId || "",
          authorId:
            typeof editData?.authorId === "object"
              ? (editData.authorId as any)?._id
              : editData?.authorId || "",
          publisherId:
            typeof editData?.publisherId === "object"
              ? (editData.publisherId as any)?._id
              : editData?.publisherId || "",
          reviewImageUrls: Array.isArray(editData?.reviewImageUrls)
            ? editData.reviewImageUrls
            : editData?.reviewImageUrls
            ? [editData.reviewImageUrls]
            : [],
        });
      } catch (err) {
        console.error("❌ Lỗi tải dữ liệu:", err);
      }
    };

    fetchData();
  }, [open, editData]);

  // Cập nhật input form
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    let newValue: any = ["price", "oldPrice", "discount"].includes(name)
      ? Number(value)
      : value;

    setFormData((prev) => {
      const newForm = { ...prev, [name]: newValue };

      // Logic "chỉ nhập một cách"
      if (name === "price" && newValue > 0) {
        newForm.oldPrice = 0;
        newForm.discount = 0;
      }
      if ((name === "oldPrice" || name === "discount") && newValue > 0) {
        newForm.price = 0;
      }

      return newForm;
    });
  };

  // Upload ảnh (bìa hoặc review)
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "coverImageUrl" | "reviewImageUrls"
  ) => {
    const files = e.target.files;
    if (!files?.length) return;

    try {
      setUploading(true);
      const uploadedUrls: string[] = [];

      for (const file of Array.from(files)) {
        const uploaded = await uploadFile(file);
        uploadedUrls.push(uploaded.file || uploaded.url);
      }

      setFormData((prev) =>
        field === "reviewImageUrls"
          ? {
              ...prev,
              reviewImageUrls: [
                ...(prev.reviewImageUrls || []),
                ...uploadedUrls,
              ],
            }
          : { ...prev, coverImageUrl: uploadedUrls[0] }
      );
    } catch (err) {
      console.error("❌ Lỗi upload file:", err);
    } finally {
      setUploading(false);
    }
  };

  // Gửi form lên server
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const dataToSend = {
        ...formData,
        averageRating: formData.averageRating ?? 0,
        reviewImageUrls: formData.reviewImageUrls || [],
      };

      if (editData) {
        await bookService.update(editData._id!, dataToSend);
      } else {
        await bookService.create(dataToSend);
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("❌ Lỗi khi lưu sách:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{editData ? "Chỉnh sửa sách" : "Thêm sách mới"}</DialogTitle>
      <DialogContent dividers>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {/* Tên sách */}
            <Grid size={6}>
              <TextField
                label="Tên sách"
                name="title"
                fullWidth
                required
                value={formData.title}
                onChange={handleChange}
                error={!!errors.title}
                helperText={errors.title}
              />
            </Grid>

            {/* Ngôn ngữ */}
            <Grid size={6}>
              <TextField
                label="Ngôn ngữ"
                name="language"
                fullWidth
                required
                value={formData.language}
                onChange={handleChange}
                error={!!errors.language}
                helperText={errors.language}
              />
            </Grid>

            {/* Thể loại */}
            <Grid size={4}>
              <TextField
                select
                label="Thể loại"
                name="bookTypeId"
                fullWidth
                required
                value={formData.bookTypeId}
                onChange={handleChange}
                error={!!errors.bookTypeId}
                helperText={errors.bookTypeId}
              >
                <MenuItem value="">== Chọn thể loại ==</MenuItem>
                {bookTypes.map((t) => (
                  <MenuItem key={t._id} value={t._id}>
                    {t.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Tác giả */}
            <Grid size={4}>
              <TextField
                select
                label="Tác giả"
                name="authorId"
                fullWidth
                required
                value={formData.authorId}
                onChange={handleChange}
                error={!!errors.authorId}
                helperText={errors.authorId}
              >
                <MenuItem value="">== Chọn tác giả ==</MenuItem>
                {authors.map((a) => (
                  <MenuItem key={a._id} value={a._id}>
                    {a.firstName + " " + a.lastName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Nhà xuất bản */}
            <Grid size={4}>
              <TextField
                select
                label="Nhà xuất bản"
                name="publisherId"
                fullWidth
                required
                value={formData.publisherId}
                onChange={handleChange}
                error={!!errors.publisherId}
                helperText={errors.publisherId}
              >
                <MenuItem value="">== Chọn nhà xuất bản ==</MenuItem>
                {publishers.map((p) => (
                  <MenuItem key={p._id} value={p._id}>
                    {p.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Người dịch */}
            <Grid size={6}>
              <TextField
                label="Người dịch"
                name="translator"
                fullWidth
                value={formData.translator}
                onChange={handleChange}
              />
            </Grid>

            {/* Kích thước */}
            <Grid size={6}>
              <TextField
                label="Kích thước (cm x cm)"
                name="size"
                fullWidth
                required
                value={formData.size}
                onChange={handleChange}
                error={!!errors.size}
                helperText={errors.size}
              />
            </Grid>

            {/* Số trang */}
            <Grid size={4}>
              <TextField
                label="Số trang"
                name="pageNumber"
                type="number"
                fullWidth
                required
                value={formData.pageNumber}
                onChange={handleChange}
                error={!!errors.pageNumber}
                helperText={errors.pageNumber}
              />
            </Grid>

            {/* Trọng lượng */}
            <Grid size={4}>
              <TextField
                label="Trọng lượng (gram)"
                name="weight"
                type="number"
                fullWidth
                required
                value={formData.weight}
                onChange={handleChange}
                error={!!errors.weight}
                helperText={errors.weight}
              />
            </Grid>

            {/* Loại bìa */}
            <Grid size={4}>
              <TextField
                select
                label="Loại bìa"
                name="bookCoverId"
                fullWidth
                required
                value={formData.bookCoverId}
                onChange={handleChange}
                error={!!errors.bookCoverId}
                helperText={errors.bookCoverId}
              >
                <MenuItem value="">== Chọn loại bìa ==</MenuItem>
                {bookCovers.map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={useDiscountPrice}
                    onChange={(e) => setUseDiscountPrice(e.target.checked)}
                    color="primary"
                  />
                }
                label="Tính giá theo giá gốc + giảm giá"
              />
            </Grid>

            {/* Giá */}
            <Grid size={4}>
              <TextField
                label="Giá (VNĐ)"
                name="price"
                type="number"
                fullWidth
                required={!useDiscountPrice}
                value={formData.price}
                onChange={handleChange}
                disabled={useDiscountPrice}
                error={!!errors.price}
                helperText={errors.price}
              />
            </Grid>

            {useDiscountPrice && (
              <>
                {/* Giá gốc */}
                <Grid size={4}>
                  <TextField
                    label="Giá gốc (VNĐ)"
                    name="oldPrice"
                    type="number"
                    fullWidth
                    required
                    value={formData.oldPrice}
                    onChange={handleChange}
                    error={!!errors.oldPrice}
                    helperText={errors.oldPrice}
                  />
                </Grid>

                {/* Giảm giá */}
                <Grid size={4}>
                  <TextField
                    label="Giảm giá (%)"
                    name="discount"
                    type="number"
                    fullWidth
                    required
                    value={formData.discount}
                    onChange={handleChange}
                    error={!!errors.discount}
                    helperText={errors.discount}
                  />
                </Grid>
              </>
            )}

            {/* Ảnh bìa */}
            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                Ảnh bìa
              </Typography>
              <Box sx={{ mt: 1 }}>
                <Button
                  variant="outlined"
                  component="label"
                  disabled={uploading}
                >
                  {uploading ? <CircularProgress size={20} /> : "Tải ảnh lên"}
                  <input
                    hidden
                    accept="image/*"
                    type="file"
                    onChange={(e) => handleFileUpload(e, "coverImageUrl")}
                  />
                </Button>

                {errors.coverImageUrl && (
                  <Typography
                    variant="caption"
                    color="error"
                    sx={{ display: "block", mt: 0.5 }}
                  >
                    {errors.coverImageUrl}
                  </Typography>
                )}
              </Box>

              {formData.coverImageUrl && (
                <Box
                  sx={{
                    position: "relative",
                    display: "inline-block",
                    mt: 1,
                  }}
                >
                  <img
                    src={formData.coverImageUrl}
                    alt="cover"
                    style={{
                      height: 120,
                      borderRadius: 6,
                      objectFit: "cover",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    }}
                  />
                  <Button
                    size="small"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, coverImageUrl: "" }))
                    }
                    sx={{
                      position: "absolute",
                      top: -10,
                      right: -10,
                      minWidth: 24,
                      height: 24,
                      borderRadius: "50%",
                      color: "white",
                      backgroundColor: "error.main",
                      "&:hover": { backgroundColor: "error.dark" },
                    }}
                  >
                    ✕
                  </Button>
                </Box>
              )}
            </Grid>

            {/* 🖼️ Ảnh review */}
            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                Ảnh review (nhiều ảnh)
              </Typography>
              <Button variant="outlined" component="label" disabled={uploading}>
                {uploading ? <CircularProgress size={20} /> : "Tải ảnh lên"}
                <input
                  hidden
                  accept="image/*"
                  multiple
                  type="file"
                  onChange={(e) => handleFileUpload(e, "reviewImageUrls")}
                />
              </Button>

              <Grid container spacing={1} sx={{ mt: 1 }}>
                {formData.reviewImageUrls?.map((url, i) => (
                  <Grid size={2} key={i}>
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        aspectRatio: "1 / 1",
                        borderRadius: 2,
                        overflow: "hidden",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                      }}
                    >
                      <img
                        src={url}
                        alt={`review-${i}`}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                      <Button
                        size="small"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            reviewImageUrls: prev.reviewImageUrls?.filter(
                              (_, idx) => idx !== i
                            ),
                          }))
                        }
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          minWidth: 24,
                          height: 24,
                          borderRadius: "50%",
                          color: "white",
                          backgroundColor: "error.main",
                          "&:hover": { backgroundColor: "error.dark" },
                        }}
                      >
                        ✕
                      </Button>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            {/* Mô tả */}
            <Grid size={12}>
              <TextField
                label="Mô tả"
                name="description"
                fullWidth
                multiline
                required
                rows={4}
                value={formData.description}
                onChange={handleChange}
                error={!!errors.description}
                helperText={errors.description}
              />
            </Grid>
            {/* Số lượng */}
            <Grid size={6}>
              <TextField
                label="Số lượng"
                name="quantity"
                type="number"
                fullWidth
                value={formData.quantity}
                onChange={handleChange}
              />
            </Grid>

            {/* Tag */}
            <Grid size={6}>
              <TextField
                label="Tag"
                name="tag"
                fullWidth
                value={formData.tag}
                onChange={handleChange}
              />
            </Grid>
          </Grid>
        </form>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button
          variant="contained"
          color="success"
          onClick={handleSubmit}
          disabled={loading || uploading}
        >
          {loading || uploading ? (
            <CircularProgress size={24} />
          ) : editData ? (
            "Lưu thay đổi"
          ) : (
            "Thêm sách"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BookAddModal;
