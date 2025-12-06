import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  Typography,
  CircularProgress,
  Box,
  FormControlLabel,
  Checkbox,
  Autocomplete,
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
import { X } from "lucide-react";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider.tsx";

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
  const notification = useNotification();

  const validate = () => {
    const newErrors: Partial<Record<keyof Book, string>> = {};

    // --- Tên sách ---
    if (!formData.title || formData.title.trim().length < 3) {
      newErrors.title = "Tên sách phải có ít nhất 3 ký tự";
    } else if (formData.title.length > 400) {
      newErrors.title = "Tên sách quá dài, tối đa 400 ký tự";
    }

    // --- Ngôn ngữ ---
    if (!formData.language) {
      newErrors.language = "Vui lòng nhập ngôn ngữ";
    } else if (formData.language.length > 300) {
      newErrors.language = "Ngôn ngữ quá dài, tối đa 300 ký tự";
    }

    // --- Thể loại, tác giả, nhà xuất bản ---
    if (!formData.bookTypeId) newErrors.bookTypeId = "Vui lòng chọn thể loại";
    if (!formData.authorId) newErrors.authorId = "Vui lòng chọn tác giả";
    if (!formData.publisherId)
      newErrors.publisherId = "Vui lòng chọn nhà xuất bản";
    if (!formData.bookCoverId) newErrors.bookCoverId = "Vui lòng chọn loại bìa";

    // --- Mô tả ---
    if (!formData.description) {
      newErrors.description = "Vui lòng nhập mô tả";
    } else if (formData.description.length > 3000) {
      newErrors.description = "Mô tả quá dài, tối đa 3000 ký tự";
    }

    // --- Kích thước ---
    if (!formData.size) newErrors.size = "Vui lòng nhập kích thước";
    else if (formData.size.length > 50) newErrors.size = "Kích thước quá dài";

    // --- Số trang ---
    if (!formData.pageNumber || formData.pageNumber <= 0) {
      newErrors.pageNumber = "Số trang phải lớn hơn 0";
    } else if (formData.pageNumber > 10000) {
      newErrors.pageNumber = "Số trang quá lớn";
    }

    // --- Trọng lượng ---
    if (!formData.weight || formData.weight <= 0) {
      newErrors.weight = "Trọng lượng phải lớn hơn 0";
    } else if (formData.weight > 50000) {
      newErrors.weight = "Trọng lượng quá lớn";
    }

    // --- Ảnh bìa ---
    if (!formData.coverImageUrl)
      newErrors.coverImageUrl = "Vui lòng tải ảnh bìa";

    // --- Average rating ---
    if (formData.averageRating == null || formData.averageRating < 0) {
      newErrors.averageRating = "Average rating không hợp lệ";
    }

    // --- Giá ---
    if (useDiscountPrice) {
      if (!(formData.oldPrice && formData.oldPrice > 0))
        newErrors.oldPrice = "Vui lòng nhập giá gốc hợp lệ";
      else if (formData.oldPrice > 1_000_000_000)
        newErrors.oldPrice = "Giá gốc quá lớn";

      if (!(formData.discount && formData.discount > 0))
        newErrors.discount = "Vui lòng nhập giảm giá hợp lệ";
      else if (formData.discount > 100)
        newErrors.discount = "Giảm giá chỉ được tối đa 100%";
    } else {
      if (!(formData.price && formData.price > 0))
        newErrors.price = "Vui lòng nhập giá hợp lệ";
      else if (formData.price > 1_000_000_000) newErrors.price = "Giá quá lớn";
    }

    // --- Tag ---
    if (tagsInput) {
      const invalidTag = tagsInput
        .split(" ")
        .some((tag) => /[^a-zA-Z0-9]/.test(tag));
      if (invalidTag)
        newErrors.tags =
          "Tags chỉ được chứa chữ và số, không có ký tự đặc biệt";
      if (tagsInput.length > 300)
        newErrors.tags = "Tags quá dài, tối đa 300 ký tự";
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
    tags: [],
    quantity: 0,
    price: 0,
    oldPrice: 0,
    discount: 0,
  });

  const [tagsInput, setTagsInput] = useState(formData.tags?.join(" ") || "");

  // Synchronize tagsInput với formData.tags khi editData thay đổi
  useEffect(() => {
    if (editData) {
      setTagsInput(editData.tags?.join(" ") || "");
    } else {
      setTagsInput("");
    }
  }, [editData, open]);

  // Khi mở dialog thì load dữ liệu
  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const [authorsRes, typesRes, publishersRes, coversRes] =
          await Promise.all([
            authorService.getAll(),
            bookTypeService.get(),
            publisherService.getAll(),
            bookCoverService.getAll(),
          ]);

        setAuthors(authorsRes.data || []);
        setBookTypes(typesRes.data || []);
        setBookCovers(coversRes.data || []);
        setPublishers(publishersRes.data || []);

        if (editData) {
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
            tags: [],
            quantity: 0,
            price: 0,
            oldPrice: 0,
            discount: 0,
          };

          const loadedData = {
            ...formDataDefaults,
            ...editData,
            bookTypeId:
              typeof editData.bookTypeId === "object"
                ? (editData.bookTypeId as any)?._id
                : editData?.bookTypeId || "",
            bookCoverId:
              typeof editData.bookCoverId === "object"
                ? (editData.bookCoverId as any)._id
                : editData?.bookCoverId || "",
            authorId:
              typeof editData.authorId === "object"
                ? (editData.authorId as any)?._id
                : editData?.authorId || "",
            publisherId:
              typeof editData.publisherId === "object"
                ? (editData.publisherId as any)?._id
                : editData?.publisherId || "",
            reviewImageUrls: Array.isArray(editData?.reviewImageUrls)
              ? editData.reviewImageUrls
              : editData?.reviewImageUrls
              ? [editData.reviewImageUrls]
              : [],
          };

          setFormData(loadedData);

          // --- Thêm phần này để tự check ô useDiscountPrice ---
          setUseDiscountPrice(
            (loadedData.oldPrice ?? 0) > 0 || (loadedData.discount ?? 0) > 0
          );

          // Đồng bộ tags
          setTagsInput(loadedData.tags?.join(" ") || "");
        }
      } catch (err: any) {
        console.error("❌ Lỗi tải dữ liệu:", err);

        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Không tải được dữ liệu sách."
        );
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

      // Lọc số lượng ảnh
      let filesToUpload: File[] = Array.from(files);
      if (field === "coverImageUrl") {
        filesToUpload = [filesToUpload[0]]; // chỉ lấy 1 ảnh đầu tiên
      } else if (field === "reviewImageUrls") {
        const currentCount = formData.reviewImageUrls?.length || 0;
        const availableSlots = 9 - currentCount;
        filesToUpload = filesToUpload.slice(0, availableSlots); // chỉ upload tối đa 9 ảnh
      }

      for (const file of filesToUpload) {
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
    } catch (err: any) {
      console.error("❌ Lỗi upload file:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Upload ảnh thất bại."
      );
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
        tags: tagsInput.split(" ").filter(Boolean),
        averageRating: formData.averageRating ?? 0,
        reviewImageUrls: formData.reviewImageUrls || [],
      };

      if (editData) {
        await bookService.update(editData._id!, dataToSend);
      } else {
        await bookService.create(dataToSend);
      }

      notification.showModal(
        "success",
        "Thành công!",
        editData ? "Cập nhật sách thành công" : "Thêm sách thành công"
      );

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("❌ Lỗi khi lưu sách:", err);
      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Có lỗi xảy ra khi lưu sách"
      );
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
              <Autocomplete
                options={bookTypes}
                getOptionLabel={(option) => option.name}
                value={
                  bookTypes.find((t) => t._id === formData.bookTypeId) || null
                }
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    bookTypeId: newValue?._id || "",
                  }))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Thể loại"
                    name="bookTypeId"
                    fullWidth
                    required
                    error={!!errors.bookTypeId}
                    helperText={errors.bookTypeId}
                    placeholder="== Chọn thể loại =="
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>

            {/* Tác giả */}
            <Grid size={4}>
              <Autocomplete
                options={authors} // danh sách tác giả
                getOptionLabel={(option) =>
                  `${option.firstName} ${option.lastName}`
                }
                value={authors.find((a) => a._id === formData.authorId) || null}
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    authorId: newValue?._id || "",
                  }))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tác giả"
                    name="authorId"
                    fullWidth
                    required
                    error={!!errors.authorId}
                    helperText={errors.authorId}
                    placeholder="== Chọn tác giả =="
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>

            {/* Nhà xuất bản */}
            <Grid size={4}>
              <Autocomplete
                options={publishers} // danh sách nhà xuất bản
                getOptionLabel={(option) => option.name}
                value={
                  publishers.find((p) => p._id === formData.publisherId) || null
                }
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    publisherId: newValue?._id || "",
                  }))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Nhà xuất bản"
                    name="publisherId"
                    fullWidth
                    required
                    error={!!errors.publisherId}
                    helperText={errors.publisherId}
                    placeholder="== Chọn nhà xuất bản =="
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
            </Grid>

            {/* Người dịch */}
            <Grid size={6}>
              <TextField
                label="Người dịch"
                name="translator"
                fullWidth
                value={formData.translator}
                onChange={handleChange}
                error={!!errors.translator}
                helperText={errors.translator}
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
              <Autocomplete
                options={bookCovers} // danh sách loại bìa
                getOptionLabel={(option) => option.name}
                value={
                  bookCovers.find((c) => c._id === formData.bookCoverId) || null
                }
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    bookCoverId: newValue?._id || "",
                  }))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Loại bìa"
                    name="bookCoverId"
                    fullWidth
                    required
                    error={!!errors.bookCoverId}
                    helperText={errors.bookCoverId}
                    placeholder="== Chọn loại bìa =="
                  />
                )}
                isOptionEqualToValue={(option, value) =>
                  option._id === value._id
                }
              />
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
                Ảnh bìa (1 ảnh duy nhất)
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
                    <X size={14} />
                  </Button>
                </Box>
              )}
            </Grid>

            {/* 🖼️ Ảnh review */}
            <Grid size={12}>
              <Typography variant="subtitle2" sx={{ mt: 1 }}>
                Ảnh review (tối đa 9 ảnh)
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
                        <X size={14} />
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
                error={!!errors.quantity}
                helperText={errors.quantity}
              />
            </Grid>

            {/* Tag */}
            <Grid size={6}>
              <TextField
                label="Tag (các tag cách nhau bởi 1 dấu cách)"
                name="tags"
                fullWidth
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                error={!!errors.tags}
                helperText={errors.tags}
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
