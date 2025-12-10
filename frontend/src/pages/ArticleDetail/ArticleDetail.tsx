import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";

// Import Layout (Đường dẫn chuẩn trong common)
import InfoPageLayout from "../../components/common/InfoPageLayout"; 
import { postService } from "../../services/postService";
import type { Post } from "../../types/Post";

export default function ArticleDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation(); 
  
  // Lấy trang trước đó từ state, mặc định là 1 nếu vào trực tiếp link
  const previousPage = location.state?.fromPage || 1;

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

  // Hàm quay lại danh sách với đúng trang cũ
  const handleBackToList = () => {
    navigate("/recruitment", { 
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
      // InfoPageLayout sẽ tự render tiêu đề ở đây (KHÔNG render thêm bên dưới nữa)
      title={post.title} 
      
      breadcrumbItems={[
        { label: "Tuyển dụng", to: "/recruitment", state: { page: previousPage } }, // Giữ state khi click breadcrumb
        { label: post.title } 
      ]}
    >
      {/* 1. Hình ảnh bài viết (Căn giữa) - Lên đầu nội dung */}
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

      {/* 3. Nút quay lại (Góc phải dưới, bỏ mũi tên) */}
      <Box sx={{ 
        mt: 5, 
        pt: 3, 
        borderTop: "1px solid #eee",
        display: "flex",           
        justifyContent: "flex-end" // Đẩy sang phải
      }}>
        <Button 
          variant="contained"
          onClick={handleBackToList} // Gọi hàm điều hướng giữ trang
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