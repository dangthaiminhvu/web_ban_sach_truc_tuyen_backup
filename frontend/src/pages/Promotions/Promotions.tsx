import { useEffect, useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import axios from "axios";
import { format } from "date-fns";
import PostGridSidebarLayout from "../../components/common/PostGridSidebarLayout";
import PostCard from "../../components/common/PostCard/PostCard";
import Pagination from "../../components/common/Pagination/Pagination";

const API_BASE_URL = "http://localhost:5000/api"; 
const PAGE_SIZE = 6; 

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

const Promotions = () => {
  const [posts, setPosts] = useState<PostData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const fetchPromotions = async (page: number) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/posts`, {
        params: {
          type: "PROMOTIONS",
          status: "PUBLISHED",  
          sort: "-createdAt",   
          page: page - 1,       
          pageSize: PAGE_SIZE
        }
      });

      if (response.data && response.data.success) {
        setPosts(response.data.data);
        const totalCount = response.data.totalCount || 0;
        setTotalPages(Math.ceil(totalCount / PAGE_SIZE));
      } else {
        setError("Không thể tải dữ liệu.");
      }
    } catch (err) {
      console.error("Error fetching promotions:", err);
      setError("Lỗi kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions(currentPage);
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

  const isSingleColumn = loading || !!error || posts.length === 0;

  return (
    <PostGridSidebarLayout 
      title="Tin khuyến mãi" 
      breadcrumbItems={[{ label: "Tin khuyến mãi" }]}
      pagination={
        totalPages > 1 ? (
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            onPageChange={handlePageChange} 
          />
        ) : null
      }
      singleColumn={isSingleColumn}
    >
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 5, width: "100%" }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Typography color="error" align="center">{error}</Typography>
      )}

      {!loading && !error && posts.length === 0 && (
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%", minHeight: "200px" }}>
            <Typography align="center" color="text.secondary">Hiện chưa có tin khuyến mãi nào.</Typography>
        </Box>
      )}

      {/* ĐÃ XÓA: Phần override sx={{ "& .MuiCardMedia-root": ... }} */}
      {!loading && posts.map((post) => (
        <Box key={post._id}>
          <PostCard
            imageUrl={post.thumbnailUrl || "https://via.placeholder.com/400x300.png?text=Khuyen+Mai"}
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

export default Promotions;