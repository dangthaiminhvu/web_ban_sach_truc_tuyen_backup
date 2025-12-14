import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Grid,
  TextField,
  Typography,
  CircularProgress,
  IconButton,
  Autocomplete,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

import { postService } from "../../../../../services/postService";
import { uploadFile } from "../../../../../services/uploadService";
import { accountService } from "../../../../../services/accountService";
import type { Post } from "../../../../../types/Post";
import type { Account } from "../../../../../types/Account";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../../hooks/useDebounce";

const PostEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const notification = useNotification();

  // State lưu user hiện tại
  const [currentUser, setCurrentUser] = useState<Account | null>(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    thumbnailUrl: "",
    authorId: currentUser?._id || "",
    status: "DRAFT",
    type: "BOOK REVIEWS",
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Post, string>>>({});
  const [authorOptions, setAuthorOptions] = useState<Account[]>([]);

  const [authorSearch, setAuthorSearch] = useState("");
  const debouncedAuthorSearch = useDebounce(authorSearch, 400);
  const [loadingAuthors, setLoadingAuthors] = useState(false);

  const validate = () => {
    const newErrors: Partial<Record<keyof Post, string>> = {};

    if (!formData.title || formData.title.trim() === "") {
      newErrors.title = "Tiêu đề là bắt buộc";
    }

    if (!formData.authorId) {
      newErrors.authorId = "Phải chọn tác giả";
    }

    if (!formData.status) {
      newErrors.status = "Trạng thái là bắt buộc";
    }

    if (!formData.content || formData.content.trim() === "") {
      newErrors.content = "Nội dung bài viết không được để trống";
    }

    return newErrors;
  };

  /** Lấy người dùng hiện tại từ localStorage (nếu cần refresh) */
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      const parsed: Account = JSON.parse(userData);
      setCurrentUser(parsed);
      setFormData((prev) => ({ ...prev, authorId: parsed._id }));
    }
  }, []);

  /** Lấy danh sách tác giả có quyền update post */
  useEffect(() => {
    const fetchAuthors = async () => {
      setLoadingAuthors(true);
      try {
        // Dùng getAll có hỗ trợ search và phân trang
        // Giả sử API hỗ trợ tham số search
        const res = await accountService.get(0, 20, {
          search: debouncedAuthorSearch,
        });
        setAuthorOptions(res.data || []);
      } catch (err: any) {
        console.error(err);
      } finally {
        setLoadingAuthors(false);
      }
    };
    fetchAuthors();
  }, [debouncedAuthorSearch]);

  /** Gán mặc định tác giả = currentUser nếu đang tạo mới */
  useEffect(() => {
    if (
      !isEdit &&
      currentUser?._id &&
      authorOptions.length > 0 &&
      !formData.authorId
    ) {
      setFormData((prev) => ({ ...prev, authorId: currentUser._id }));
    }
  }, [isEdit, currentUser, authorOptions, formData.authorId]);

  /** Nếu edit, load dữ liệu bài viết */
  useEffect(() => {
    if (!isEdit) return;

    const fetchPost = async () => {
      setLoading(true);
      try {
        const res = await postService.getById(id!); // res: { success, data, message }
        if (res.success && res.data) {
          setFormData({
            title: res.data.title,
            content: res.data.content || "",
            thumbnailUrl: res.data.thumbnailUrl || "",
            authorId:
              (res.data.authorId && res.data.authorId._id) ||
              (currentUser && currentUser._id) ||
              "",
            status: res.data.status || "DRAFT",
            type: res.data.type || "BOOK REVIEWS",
          });
        } else {
          notification.showModal(
            "error",
            "Lỗi!",
            res.message || "Không tải được bài viết!"
          );
        }
      } catch (err: any) {
        console.error("Lỗi khi tải bài viết:", err);
        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Lỗi khi tải bài viết!"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, currentUser, isEdit]);

  /** Cập nhật input */
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  /** Upload ảnh */
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: "thumbnail" | "content"
  ) => {
    const files = e.target.files;
    if (!files?.length) return;

    try {
      setUploading(true);
      const uploaded = await uploadFile(files[0]);
      const url = uploaded.file || uploaded.url;

      if (mode === "thumbnail") {
        setFormData((prev) => ({ ...prev, thumbnailUrl: url }));
      } else {
        setFormData((prev) => ({
          ...prev,
          content: `${
            prev.content || ""
          }<p><img src="${url}" alt="image" /></p>`,
        }));
      }
    } catch (err: any) {
      console.error("Upload ảnh lỗi:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Upload ảnh thất bại. Vui lòng thử lại."
      );
    } finally {
      setUploading(false);
    }
  };

  /** Xóa thumbnail */
  const handleRemoveThumbnail = () => {
    setFormData((prev) => ({ ...prev, thumbnailUrl: "" }));
  };

  /** Gửi form */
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
      const selectedAuthor =
        authorOptions.find((a) => a._id === formData.authorId) || currentUser;

      const payload: Partial<Post> = {
        ...formData,
        authorId: selectedAuthor
          ? {
              _id: selectedAuthor._id,
              userName: selectedAuthor.username || "",
            }
          : undefined,
        status: formData.status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
        type: formData.type as
          | "BOOK REVIEWS"
          | "NEW BOOKS"
          | "RECRUITMENTS"
          | "CONTESTS"
          | "EVENTS"
          | "PROMOTIONS"
          | "READERS"
          | "AUTHORS"
          | "INTERNAL ACTIVITIES"
          | "OTHER ACTIVITIES",
      };

      if (isEdit) {
        await postService.update(id!, payload);

        notification.showModal(
          "success",
          "Thành công!",
          "Bài viết đã được cập nhật thành công."
        );
      } else {
        await postService.create(payload);

        notification.showModal(
          "success",
          "Thành công!",
          "Bài viết đã được tạo thành công."
        );
      }

      navigate("/admin/posts");
    } catch (err: any) {
      console.error("Lỗi khi lưu bài viết:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Lỗi khi lưu bài viết."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <Box mt={5} textAlign="center">
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ px: 3, py: 2 }}>
      <Typography variant="h4" fontWeight="bold" mb={3}>
        {isEdit ? "Chỉnh sửa bài viết" : "Thêm bài viết mới"}
      </Typography>

      <style>{`
          .quill-wrapper .ql-editor img {
            max-width: 50%;
            display: block;
            margin: 0 auto;
          }
        `}</style>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Tiêu đề */}
          <Grid size={12}>
            <TextField
              label="Tiêu đề"
              name="title"
              fullWidth
              required
              value={formData.title}
              onChange={handleChange}
            />
          </Grid>

          {/* Trạng thái */}
          <Grid size={isEdit ? 3 : 6}>
            <Autocomplete
              size="small"
              options={["DRAFT", "PUBLISHED", "ARCHIVED"]}
              getOptionLabel={(option) =>
                option === "DRAFT"
                  ? "BẢN NHÁP"
                  : option === "PUBLISHED"
                  ? "CÔNG KHAI"
                  : "LƯU TRỮ"
              }
              value={formData.status || "DRAFT"}
              onChange={(_, selected) =>
                setFormData((prev) => ({ ...prev, status: selected || "" }))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Trạng thái"
                  required
                  error={!!errors.status}
                  size="small"
                />
              )}
            />
          </Grid>

          {/* Loại bài viết */}
          <Grid size={isEdit ? 3 : 6}>
            <Autocomplete
              size="small"
              options={[
                "BOOK REVIEWS",
                "NEW BOOKS",
                "RECRUITMENTS",
                "CONTESTS",
                "EVENTS",
                "PROMOTIONS",
                "READERS",
                "AUTHORS",
                "INTERNAL ACTIVITIES",
                "OTHER ACTIVITIES",
              ]}
              getOptionLabel={(option) =>
                option === "BOOK REVIEWS"
                  ? "BÌNH PHẨM SÁCH"
                  : option === "NEW BOOKS"
                  ? "SÁCH MỚI"
                  : option === "RECRUITMENTS"
                  ? "TUYỂN DỤNG"
                  : option === "CONTESTS"
                  ? "CUỘC THI"
                  : option === "EVENTS"
                  ? "SỰ KIỆN"
                  : option === "PROMOTIONS"
                  ? "KHUYẾN MÃI"
                  : option === "READERS"
                  ? "GÓC BẠN ĐỌC"
                  : option === "AUTHORS"
                  ? "GÓC TÁC GIẢ"
                  : option === "INTERNAL ACTIVITIES"
                  ? "HOẠT ĐỘNG NỘI BỘ"
                  : "HOẠT ĐỘNG KHÁC"
              }
              value={formData.type || "BOOK REVIEWS"}
              onChange={(_, selected) =>
                setFormData((prev) => ({ ...prev, type: selected || "" }))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Loại bài viết"
                  required
                  error={!!errors.type}
                  size="small"
                />
              )}
            />
          </Grid>

          {isEdit && (
            <Grid size={6}>
              <Autocomplete
                size="small"
                options={authorOptions}
                getOptionLabel={(option) => option.username}
                value={
                  authorOptions.find((a) => a._id === formData.authorId) || null
                }
                onChange={(_, selected) => {
                  setFormData((prev) => ({
                    ...prev,
                    authorId: selected?._id || "",
                  }));
                }}
                loading={loadingAuthors}
                filterOptions={(x) => x}
                onInputChange={(_, newInputValue) =>
                  setAuthorSearch(newInputValue)
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Tác giả"
                    required
                    error={!!errors.authorId}
                    // Thêm vòng xoay loading vào input
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {loadingAuthors ? (
                            <CircularProgress color="inherit" size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </Grid>
          )}

          {/* Thumbnail */}
          <Grid size={12}>
            <Typography variant="subtitle2" mb={1}>
              Ảnh thumbnail
            </Typography>
            <Button
              variant="outlined"
              component="label"
              disabled={uploading}
              sx={{ mb: 1 }}
            >
              {uploading ? <CircularProgress size={20} /> : "Tải ảnh lên"}
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={(e) => handleFileUpload(e, "thumbnail")}
              />
            </Button>

            {formData.thumbnailUrl && (
              <Box mt={2} sx={{ position: "relative", textAlign: "center" }}>
                <img
                  src={formData.thumbnailUrl}
                  alt="thumbnail"
                  style={{
                    maxWidth: "80%",
                    maxHeight: 400,
                    objectFit: "cover",
                    borderRadius: 4,
                    display: "block",
                    margin: "0 auto",
                  }}
                />
                <IconButton
                  onClick={handleRemoveThumbnail}
                  sx={{
                    position: "absolute",
                    top: 0,
                    right: "10%",
                    color: "red",
                  }}
                >
                  <CloseIcon />
                </IconButton>
              </Box>
            )}
          </Grid>

          {/* Nội dung */}
          <Grid size={12} sx={{ mb: 4 }}>
            <Typography variant="subtitle2" mb={1}>
              Nội dung bài viết *
            </Typography>

            <Button
              variant="outlined"
              size="small"
              component="label"
              disabled={uploading}
              sx={{ mb: 2 }}
            >
              {uploading ? (
                <CircularProgress size={16} />
              ) : (
                "Chèn ảnh vào nội dung"
              )}
              <input
                hidden
                accept="image/*"
                type="file"
                onChange={(e) => handleFileUpload(e, "content")}
              />
            </Button>

            <div className="quill-wrapper">
              <ReactQuill
                theme="snow"
                value={formData.content}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, content: value }))
                }
                placeholder="Nhập nội dung bài viết tại đây..."
                style={{ height: 400, borderRadius: 4 }} // chỉ container
              />
              <style>
                {`
                  .quill-wrapper .ql-editor {
                    min-height: 400px;
                    background-color: #fefefe;
                    border-radius: 4px;
                    padding: 10px;
                  }
                `}
              </style>
            </div>
          </Grid>

          {/* Nút hành động */}
          <Grid size={12} textAlign="right">
            <Button onClick={() => navigate(-1)} sx={{ mr: 2 }} color="inherit">
              Hủy
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="success"
              disabled={loading || uploading}
            >
              {loading || uploading ? (
                <CircularProgress size={24} />
              ) : isEdit ? (
                "Cập nhật bài viết"
              ) : (
                "Thêm bài viết"
              )}
            </Button>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};

export default PostEditor;
