// src/pages/InternalActivities/OtherActivities.tsx
import { useEffect, useState } from "react";
import BlogCategoryPage from "../../components/common/Blog/BlogCategoryPage";
import logo from "../../assets/logo_trang.png";
import type { Post } from "../../types/Post";
import type { Banner } from "../../types/Banner";
import { postService } from "../../services/postService";
import { bannerService } from "../../services/bannerService";

const PAGE_SIZE = 6;

export default function OtherActivities() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [topBanner, setTopBanner] = useState<Banner | null>(null);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  /* =======================
     FETCH POSTS USING postService
  ======================= */
  const fetchPosts = async (page: number) => {
    try {
      const res = await postService.get(page - 1, PAGE_SIZE, {
        type: "OTHER ACTIVITIES",
        status: "PUBLISHED",
      });

      if (res.success) {
        setPosts(res.data);
        setTotalPages(Math.ceil(res.totalCount / PAGE_SIZE));
      }
    } catch (error) {
      console.error("Error fetching OTHER ACTIVITIES posts:", error);
    }
  };

  /* =======================
     FETCH BANNERS USING bannerService
  ======================= */
  const fetchBanners = async () => {
    try {
      const [topRes, middleRes] = await Promise.all([
        bannerService.get(0, 1, { position: "HOME_TOP", isActive: true }),
        bannerService.get(0, 3, { position: "HOME_MIDDLE", isActive: true }),
      ]);

      if (topRes.success && topRes.data.length > 0) {
        setTopBanner(topRes.data[0]);
      }

      if (middleRes.success && middleRes.data.length > 0) {
        setMiddleBanners(middleRes.data);
      }
    } catch (error) {
      console.error("Error fetching banners:", error);
    }
  };

  /* =======================
     EFFECT
  ======================= */
  useEffect(() => {
    fetchPosts(currentPage);
    fetchBanners();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  /* =======================
     RENDER
  ======================= */
  return (
    <BlogCategoryPage
      title="Hoạt động khác"
      items={posts}
      activeMenu="Hoạt động khác"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="#"
      menuType="activityGroup"
      topBanner={
        topBanner?.imageUrl
          ? { src: topBanner.imageUrl, alt: topBanner.title }
          : undefined
      }
      sidebarBanners={middleBanners
        .filter((b) => b.imageUrl)
        .map((b) => ({ src: b.imageUrl!, alt: b.title }))}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}
