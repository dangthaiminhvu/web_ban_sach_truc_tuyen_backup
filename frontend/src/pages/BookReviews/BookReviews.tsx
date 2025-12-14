// src/pages/BookReviews.tsx
import { useState } from "react";
import BlogCategoryPage from "../../components/common/Blog/BlogCategoryPage";
import logo from "../../assets/logo_trang.png";
import banner1 from "../../assets/test_product.png";

type BlogItem = {
  id: number;
  title: string;
  author: string;
  desc: string;
  img: string;
};

const reviewData: BlogItem[] = [
  {
    id: 1,
    title: "Review: 'Cà Phê Cùng Tony' – Cuốn sách truyền cảm hứng nhất mình từng đọc",
    author: "Nguyễn Ngọc Ánh",
    desc: "Không chỉ là những câu chuyện, đây là hành trình trưởng thành đầy nước mắt và nụ cười của Tony Buổi Sáng...",
    img: banner1,
  },
  {
    id: 2,
    title: "Review: 'Nhà Giả Kim' – Hành trình theo đuổi giấc mơ",
    author: "Trần Minh",
    desc: "Đã đọc đi đọc lại 3 lần mà vẫn thấy mới. Cuốn sách này thay đổi hoàn toàn cách mình nhìn về cuộc sống...",
    img: banner1,
  },
  {
    id: 3,
    title: "Review: 'Atomic Habits' – Thay đổi nhỏ, kết quả lớn",
    author: "Hương Ly",
    desc: "Chỉ sau 30 ngày áp dụng, mình đã dậy sớm lúc 5h sáng mỗi ngày. Cảm ơn James Clear và Mùi Mực!",
    img: banner1,
  },
];

const ITEMS_PER_PAGE = 6;

export default function BookReviews() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(reviewData.length / ITEMS_PER_PAGE);
  const paginatedData = reviewData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <BlogCategoryPage
      title="Review sách"
      items={paginatedData}
      activeMenu="Review sách"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="https://facebook.com/muimuc"
      banners={[{ src: banner1, alt: "Review sách hay" }]}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}