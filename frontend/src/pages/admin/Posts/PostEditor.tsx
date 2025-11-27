import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Grid,
  TextField,
  MenuItem,
  Typography,
  CircularProgress,
  IconButton,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useParams, useNavigate } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

import { postService } from "../../../services/postService";
import { uploadFile } from "../../../services/uploadService";
import { accountService } from "../../../services/accountService"; // Import hàm getAccounts từ accountService
import type { Post } from "../../../types/Post";
import type { Account } from "../../../types/Account";

const PostEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();

  // 🔹 State lưu user hiện tại
  const [currentUser, setCurrentUser] = useState<Account | null>(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });

  const [authors, setAuthors] = useState<Account[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    thumbnailUrl: "",
    authorId: currentUser?._id || "",
    status: "DRAFT",
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof Post, string>>>({});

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
      try {
        const res = await accountService.getAll(1, 100);
        if (res.success && res.data) {
          // Tạo hàm kiểm tra quyền cho một account
          const canAccountUpdatePost = (account: Account) => {
            if (!account?.role?.permissions) return false;
            return account.role.permissions.some(
              (p) => p.resource === "posts" && p.update === true
            );
          };

          // Lọc ra những người có quyền update post
          const filtered = res.data.filter(canAccountUpdatePost);
          setAuthors(filtered);
        }
      } catch (err) {
        console.error("❌ Lỗi khi tải danh sách tác giả:", err);
      }
    };
    fetchAuthors();
  }, []);

  /** Gán mặc định tác giả = currentUser nếu đang tạo mới */
  useEffect(() => {
    if (
      !isEdit &&
      currentUser?._id &&
      authors.length > 0 &&
      !formData.authorId
    ) {
      setFormData((prev) => ({ ...prev, authorId: currentUser._id }));
    }
  }, [isEdit, currentUser, authors, formData.authorId]);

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
            slug: res.data.slug || "",
            content: res.data.content || "",
            thumbnailUrl: res.data.thumbnailUrl || "",
            authorId:
              (res.data.authorId && res.data.authorId._id) ||
              (currentUser && currentUser._id) ||
              "",
            status: res.data.status || "DRAFT",
          });
        } else {
          alert("Không tải được bài viết!");
        }
      } catch (err) {
        console.error("❌ Lỗi khi tải bài viết:", err);
        alert("Lỗi khi tải bài viết!");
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
    } catch (err) {
      console.error("❌ Upload ảnh lỗi:", err);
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
        authors.find((a) => a._id === formData.authorId) || currentUser;

      const payload: Partial<Post> = {
        ...formData,
        authorId: selectedAuthor
          ? {
              _id: selectedAuthor._id,
              firstName: selectedAuthor.firstName || "",
              lastName: selectedAuthor.lastName || "",
              email: selectedAuthor.email || "",
            }
          : undefined,
        status: formData.status as "DRAFT" | "PUBLISHED" | "ARCHIVED",
      };

      if (isEdit) {
        await postService.update(id!, payload);
        alert("Bài viết đã được cập nhật thành công!");
      } else {
        await postService.create(payload);
        alert("Bài viết đã được tạo thành công!");
      }

      navigate("/admin/posts");
    } catch (err) {
      console.error("❌ Lỗi khi lưu bài viết:", err);
      alert("Đã xảy ra lỗi khi lưu bài viết!");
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

          {/* Slug */}
          <Grid size={12}>
            <TextField
              label="Slug (URL)"
              name="slug"
              fullWidth
              value={formData.slug}
              onChange={handleChange}
              helperText="Ví dụ: bai-viet-ve-sach-moi"
              error={!!errors.slug}
            />
          </Grid>

          {/* Trạng thái */}
          <Grid size={6}>
            <TextField
              select
              label="Trạng thái"
              name="status"
              fullWidth
              required
              value={formData.status}
              onChange={handleChange}
              error={!!errors.status}
              helperText={errors.status}
            >
              <MenuItem value="">== Chọn trạng thái ==</MenuItem>
              <MenuItem value="DRAFT">BẢN NHÁP</MenuItem>
              <MenuItem value="PUBLISHED">CÔNG KHAI</MenuItem>
              <MenuItem value="ARCHIVED">LƯU TRỮ</MenuItem>
            </TextField>
          </Grid>

          <Grid size={6}>
            <FormControl fullWidth variant="outlined">
              <InputLabel id="author-label" required>
                Tác giả
              </InputLabel>
              <Select
                labelId="author-label"
                name="authorId"
                value={
                  authors.some((a) => a._id === formData.authorId)
                    ? formData.authorId
                    : ""
                }
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, authorId: e.target.value }))
                }
                label="Tác giả"
                error={!!errors.authorId}
              >
                <MenuItem value="">== Chọn tác giả ==</MenuItem>
                {authors.map((author) => (
                  <MenuItem key={author._id} value={author._id}>
                    {author.firstName} {author.lastName}
                  </MenuItem>
                ))}
                {errors.authorId && (
                  <Typography variant="caption" color="error">
                    {errors.authorId}
                  </Typography>
                )}
              </Select>
            </FormControl>
          </Grid>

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
              sx={{ mb: 1 }}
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
                style={{
                  height: 400,
                  borderRadius: 4,
                  backgroundColor: "#fefefe",
                }}
                placeholder="Nhập nội dung bài viết tại đây..."
              />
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
