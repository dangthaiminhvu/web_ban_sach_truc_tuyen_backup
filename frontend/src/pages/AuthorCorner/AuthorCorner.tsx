// src/pages/AuthorCorner/AuthorCorner.tsx
import { useEffect, useState } from "react";
import axios from "axios";
import BlogCategoryPage from "../../components/common/Blog/BlogCategoryPage";
import logo from "../../assets/logo_trang.png";
import type { Post } from "../../types/Post";

const API_BASE_URL = "http://localhost:5000/api";
const PAGE_SIZE = 6;

type Banner = {
  _id: string;
  title: string;
  imageUrl: string;
  position: "HOME_TOP" | "HOME_MIDDLE";
};

export default function AuthorCorner() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [topBanner, setTopBanner] = useState<Banner | null>(null);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  /* =======================
     FETCH POSTS
  ======================= */
  const fetchAuthorPosts = async (page: number) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/posts`, {
        params: {
          type: "AUTHORS",
          status: "PUBLISHED",
          page: page - 1,
          pageSize: PAGE_SIZE,
          sort: "-createdAt",
        },
      });

      if (res.data?.success) {
        const totalCount = res.data.totalCount || 0;
        setPosts(res.data.data || []);
        setTotalPages(Math.ceil(totalCount / PAGE_SIZE));
      }
    } catch (error) {
      console.error("Error fetching author posts:", error);
    }
  };

  /* =======================
     FETCH BANNERS
  ======================= */
  const fetchBanners = async () => {
    try {
      const [topRes, middleRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/banners`, {
          params: { position: "HOME_TOP", isActive: true },
        }),
        axios.get(`${API_BASE_URL}/banners`, {
          params: { position: "HOME_MIDDLE", isActive: true },
        }),
      ]);

      if (topRes.data?.success) {
        setTopBanner(topRes.data.data?.[0] || null);
      }

      if (middleRes.data?.success) {
        setMiddleBanners((middleRes.data.data || []).slice(0, 3));
      }
    } catch (error) {
      console.error("Error fetching banners:", error);
    }
  };

  /* =======================
     EFFECT
  ======================= */
  useEffect(() => {
    fetchAuthorPosts(currentPage);
    fetchBanners();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  /* =======================
     RENDER
  ======================= */
  return (
    <BlogCategoryPage
      title="Góc tác giả"
      items={posts}
      activeMenu="Góc tác giả"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="#"
      topBanner={
        topBanner
          ? { src: topBanner.imageUrl, alt: topBanner.title }
          : undefined
      }
      sidebarBanners={middleBanners.map((b) => ({
        src: b.imageUrl,
        alt: b.title,
      }))}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}
