import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom"; 
import BlogCategoryPage from "../../components/common/Blog/BlogCategoryPage";
import logo from "../../assets/logo_trang.png";

import type { Post } from "../../types/Post";
import type { Banner } from "../../types/Banner";

import { postService } from "../../services/postService";
import { bannerService } from "../../services/bannerService";

const PAGE_SIZE = 6;

export default function Events() {
  const location = useLocation();
  /* =======================
    STATE
  ======================= */
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(location.state?.fromPage || 1);
  const [totalPages, setTotalPages] = useState(1);

  const [topBanner, setTopBanner] = useState<Banner | null>(null);
  const [middleBanners, setMiddleBanners] = useState<Banner[]>([]);

  /* =======================
    FETCH POSTS
  ======================= */
  const fetchEvents = async (page: number) => {
    try {
      const res = await postService.get(page - 1, PAGE_SIZE, {
        type: "EVENTS",
        status: "PUBLISHED",
      });

      if (res.success) {
        setPosts(res.data);
        setTotalPages(Math.ceil(res.totalCount / PAGE_SIZE));
      }
    } catch (error) {
      console.error("Error fetching events:", error);
    }
  };

  /* =======================
    FETCH BANNERS
  ======================= */
  const fetchBanners = async () => {
    try {
      const [topRes, middleRes] = await Promise.all([
        bannerService.get(0, 1, {
          position: "HOME_TOP",
          isActive: true,
        }),
        bannerService.get(0, 3, {
          position: "HOME_MIDDLE",
          isActive: true,
        }),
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
    fetchEvents(currentPage);
    fetchBanners();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  /* =======================
    RENDER
  ======================= */
  return (
    <BlogCategoryPage
      title="Sự kiện & Cuộc thi"
      items={posts}
      activeMenu="Sự kiện & Cuộc thi"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="#"
      menuType="newsGroup"
      topBanner={
        topBanner?.imageUrl
          ? { src: topBanner.imageUrl, alt: topBanner.title }
          : undefined
      }
      sidebarBanners={middleBanners
        .filter((b) => b.imageUrl)
        .map((b) => ({
          src: b.imageUrl!,
          alt: b.title,
        }))}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}