import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

// Import Layout
import InfoPageLayout from "../../components/common/InfoPageLayout"; 
import { postService } from "../../services/postService";
import type { Post } from "../../types/Post";

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation(); 
  
  // --- LOGIC NHẬN THÔNG TIN TỪ TRANG DANH SÁCH ---
  // Lấy trang trước đó từ state, mặc định là 1
  const previousPage = location.state?.fromPage || 1;
  // Lấy đường dẫn quay lại (mặc định là /recruitment nếu không có)
  const backPath = location.state?.source || "/recruitment";
  // Lấy tên breadcrumb (mặc định là Tuyển dụng nếu không có)
  const backLabel = location.state?.sourceLabel || "Tuyển dụng";
  // ------------------------------------------------

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Tự động cuộn mượt lên đầu trang khi slug thay đổi
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  useEffect(() => {
    const fetchPostDetail = async () => {
      if (!slug) return;
      
      try {
        setLoading(true);
        const response = await postService.getBySlug(slug);

        if (response.success && response.data) {
          setPost(response.data);
        } else {
          setError("Không tìm thấy bài viết.");
        }
      } catch (err) {
        console.error("Error fetching article:", err);
        setError("Có lỗi xảy ra khi tải bài viết.");
      } finally {
        setLoading(false);
      }
    };

    fetchPostDetail();
  }, [slug]);

  // Hàm quay lại danh sách
  const handleBackToList = () => {
    navigate(backPath, { 
      state: { page: previousPage } 
    });
  };

  // View: Đang tải
  if (loading) {
    return (
      <InfoPageLayout title="Đang tải...">
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      </InfoPageLayout>
    );
  }

  // View: Lỗi hoặc không tìm thấy
  if (error || !post) {
    return (
      <InfoPageLayout title="Không tìm thấy">
        <Box sx={{ textAlign: "center", py: 5 }}>
          <Typography color="error" variant="h6" gutterBottom>
            {error || "Bài viết không tồn tại"}
          </Typography>
          <Button variant="contained" onClick={handleBackToList} sx={{ mt: 2 }}>
            Quay lại
          </Button>
        </Box>
      </InfoPageLayout>
    );
  }

  // View: Hiển thị nội dung
  return (
    <InfoPageLayout 
      title={post.title} 
      
      breadcrumbItems={[
        // Dùng biến động backLabel và backPath để hiển thị đúng "Sự kiện" hoặc "Tuyển dụng"
        { label: backLabel, to: backPath, state: { page: previousPage } }, 
        { label: post.title } 
      ]}
    >
      {/* 1. Hình ảnh bài viết (Căn giữa) */}
      {post.thumbnailUrl && (
        <Box 
          sx={{ 
            display: "flex", 
            justifyContent: "center", 
            width: "100%", 
            mb: 4 
          }}
        >
          <Box 
            component="img" 
            src={post.thumbnailUrl} 
            alt={post.title}
            sx={{ 
              maxWidth: "100%", 
              height: "auto", 
              maxHeight: "500px", 
              objectFit: "contain",
              borderRadius: "4px"
            }}
          />
        </Box>
      )}

      {/* 2. Phần mô tả (Nội dung từ Database) */}
      <Box 
        className="post-content"
        sx={{ 
          color: "#333",
          fontSize: "15px",
          lineHeight: 1.8,
          textAlign: "justify",
          "& p": { mb: 2 },
          "& h2, & h3": { fontWeight: "bold", mt: 3, mb: 1 },
          "& img": { 
            display: "block", 
            maxWidth: "100%", 
            height: "auto !important", 
            mx: "auto", 
            my: 2 
          },
          "& ul, & ol": { pl: 4, mb: 2 }
        }}
        dangerouslySetInnerHTML={{ __html: post.content || "" }} 
      />

      {/* 3. Nút quay lại (Góc phải dưới) */}
      <Box sx={{ 
        mt: 5, 
        pt: 3, 
        borderTop: "1px solid #eee",
        display: "flex",           
        justifyContent: "flex-end"
      }}>
        <Button 
          variant="contained"
          onClick={handleBackToList} // Gọi hàm điều hướng động
          sx={{
            textTransform: "none",
            minWidth: "150px"
          }}
        >
          Quay lại danh sách
        </Button>
      </Box>
    </InfoPageLayout>
  );
}