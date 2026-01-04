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
  const previousPage = location.state?.fromPage || 1;
  const [backPath, setBackPath] = useState<string>(
    location.state?.fromPath || "/recruitment"
  );
  const [backLabel, setBackLabel] = useState<string>(
    location.state?.fromLabel || "Tuyển dụng"
  );

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const getFallbackByPostType = (type?: string) => {
    switch (type) {
      case "EVENTS":
        return { path: "/events", label: "Sự kiện" };
      case "RECRUITMENTS":
        return { path: "/recruitment", label: "Tuyển dụng" };
      case "PROMOTIONS":
        return { path: "/promotions", label: "Khuyến mãi" };
      case "NEW BOOKS":
        return { path: "/new-books", label: "Sách mới" };
      case "BOOK REVIEWS":
        return { path: "/book-reviews", label: "Review sách" };
      case "AUTHORS":
        return { path: "/author-corner", label: "Góc tác giả" };
      case "READERS":
        return { path: "/reader-corner", label: "Góc bạn đọc" };
      default:
        return { path: "/recruitment", label: "Tuyển dụng" };
    }
  };

  useEffect(() => {
    if (
      (slug === "undefined" || !slug) &&
      location.pathname.startsWith("/article")
    ) {
      navigate(backPath, { replace: true });
      return;
    }
  }, [slug, navigate, backPath, location.pathname]);

  useEffect(() => {
    const fetchPostDetail = async () => {
      if (!slug || slug === "undefined") return;

      try {
        setLoading(true);
        const response = await postService.getBySlug(slug);

        if (response.success && response.data) {
          setPost(response.data);
          if (!location.state?.fromPath) {
            const fallback = getFallbackByPostType(response.data.type);
            setBackPath(fallback.path);
            setBackLabel(fallback.label);
          }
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

  const handleBackToList = () => {
    navigate(backPath, {
      state: { fromPage: previousPage },
    });
  };

  if (loading) {
    return (
      <InfoPageLayout title="Đang tải...">
        <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
          <CircularProgress />
        </Box>
      </InfoPageLayout>
    );
  }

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

  return (
    <InfoPageLayout
      title={post.title}
      breadcrumbItems={[
        { label: backLabel, to: backPath, state: { fromPage: previousPage } },
        { label: post.title },
      ]}
    >
      {post.thumbnailUrl && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            width: "100%",
            mb: 4,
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
              borderRadius: "4px",
            }}
          />
        </Box>
      )}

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
            my: 2,
          },
          "& ul, & ol": { pl: 4, mb: 2 },
        }}
        dangerouslySetInnerHTML={{ __html: post.content || "" }}
      />

      <Box
        sx={{
          mt: 5,
          pt: 3,
          borderTop: "1px solid #eee",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="contained"
          onClick={handleBackToList}
          sx={{ textTransform: "none", minWidth: "150px" }}
        >
          Quay lại danh sách
        </Button>
      </Box>
    </InfoPageLayout>
  );
}
