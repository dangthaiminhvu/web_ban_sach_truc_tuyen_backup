import { useEffect, useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import axios from "axios";
import { format } from "date-fns";
import PostGridSidebarLayout from "../../components/common/PostGridSidebarLayout";
import PostCard from "../../components/common/PostCard/PostCard";
import Pagination from "../../components/common/Pagination/Pagination"; // Giả sử bạn để file Pagination ở đây

// URL API Backend
const API_BASE_URL = "http://localhost:5000/api"; 
const PAGE_SIZE = 6; // Số bài viết mỗi trang

interface PostData {
  _id: string;
  title: string;
  slug: string;
  content: string;
  thumbnailUrl: string;
  createdAt: string;
  author?: {
    username: string;
    firstName?: string;
    lastName?: string;
  };
}

const Recruitment = () => {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // State phân trang
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Hàm gọi API
  const fetchRecruitments = async (page: number) => {
    try {
      setLoading(true);
      // Gọi API với tham số phân trang
      const response = await axios.get(`${API_BASE_URL}/posts`, {
        params: {
          type: "RECRUITMENTS",
          status: "PUBLISHED",
          sort: "-createdAt",
          page: page - 1, // Backend tính page từ 0
          pageSize: PAGE_SIZE
        }
      });

      if (response.data && response.data.success) {
        setPosts(response.data.data);
        // Tính tổng số trang dựa trên totalCount trả về
        const totalCount = response.data.totalCount || 0;
        setTotalPages(Math.ceil(totalCount / PAGE_SIZE));
      } else {
        setError("Không thể tải dữ liệu.");
      }
    } catch (err) {
      console.error("Error fetching recruitments:", err);
      setError("Lỗi kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  // Gọi lại API mỗi khi currentPage thay đổi
  useEffect(() => {
    fetchRecruitments(currentPage);
    // Scroll lên đầu trang khi chuyển trang
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getAuthorName = (author: PostData["author"]) => {
    if (!author) return "Mùi Mực";
    if (author.lastName && author.firstName) {
      return `${author.lastName} ${author.firstName}`;
    }
    return author.username || "Admin";
  };

  return (
    <PostGridSidebarLayout 
      title="Tuyển dụng" 
      breadcrumbItems={[{ label: "Tuyển dụng" }]}
      // Truyền component Pagination vào Layout
      pagination={
        totalPages > 1 ? (
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={handlePageChange} 
          />
        ) : null
      }
    >
      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 5, width: "100%" }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Typography color="error" align="center">{error}</Typography>
      )}

      {/* Empty */}
      {!loading && !error && posts.length === 0 && (
        <Typography align="center" color="text.secondary">
          Hiện chưa có tin tuyển dụng nào.
        </Typography>
      )}

      {/* List Posts */}
      {!loading && posts.map((post) => (
        <Box key={post._id}>
          <PostCard
            imageUrl={post.thumbnailUrl || "https://via.placeholder.com/400x300.png?text=Tuyen+Dung"}
            title={post.title}
            author={getAuthorName(post.author)}
            date={post.createdAt ? format(new Date(post.createdAt), "dd/MM/yyyy") : ""}
            content={post.content}
            titleColor="#333"
          />
        </Box>
      ))}
    </PostGridSidebarLayout>
  );
};

export default Recruitment;