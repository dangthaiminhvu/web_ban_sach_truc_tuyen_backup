// src/pages/ReaderCorner.tsx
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

const readerData: BlogItem[] = [
  {
    id: 1,
    title: "Mình đã khóc khi đọc 'Bố Con Cá Gai' ở tuổi 30",
    author: "Lan Hương",
    desc: "Cuốn sách này làm mình nhớ bố da diết. Cảm ơn Mùi Mực đã mang đến những cuốn sách chạm đến trái tim...",
    img: banner1,
  },
  {
    id: 2,
    title: "Sách đã cứu mình khỏi trầm cảm",
    author: "Minh Khang",
    desc: "Có những ngày mình chỉ muốn buông xuôi, nhưng rồi 'Tuesdays with Morrie' xuất hiện... Cảm ơn sách, cảm ơn Mùi Mực!",
    img: banner1,
  },
  {
    id: 3,
    title: "Từ một người ghét đọc sách đến đọc 50 cuốn/năm",
    author: "Thảo Ngọc",
    desc: "Chỉ vì một lần lướt qua Mùi Mực và mua thử 'Đắc Nhân Tâm'... giờ mình nghiện đọc sách luôn rồi!",
    img: banner1,
  },
];

const ITEMS_PER_PAGE = 6;

export default function ReaderCorner() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(readerData.length / ITEMS_PER_PAGE);
  const paginatedData = readerData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <BlogCategoryPage
      title="Góc bạn đọc"
      items={paginatedData}
      activeMenu="Góc bạn đọc"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="https://facebook.com/muimuc"
      banners={[{ src: banner1, alt: "Cảm nhận từ bạn đọc" }]}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}