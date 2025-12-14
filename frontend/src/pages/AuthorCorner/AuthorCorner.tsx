// src/pages/AuthorCorner.tsx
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


const authorData: BlogItem[] = [
  {
    id: 1,
    title: "Tác giả Nguyễn Nhật Ánh – Người kể chuyện tuổi thơ",
    author: "Mùi Mực",
    desc: "Những cuốn sách của Nguyễn Nhật Ánh như 'Mắt Biếc', 'Cho tôi xin một vé đi tuổi thơ' đã trở thành kỷ niệm đẹp của bao thế hệ...",
    img: banner1,
  },
  {
    id: 2,
    title: "Marc Levy – Ông hoàng tiểu thuyết lãng mạn Pháp",
    author: "Mùi Mực",
    desc: "Với văn phong nhẹ nhàng, sâu lắng, Marc Levy đã chinh phục hàng triệu trái tim trên toàn thế giới...",
    img: banner1,
  },
  {
    id: 3,
    title: "Rosie Nguyễn – Nữ tác giả truyền cảm hứng sống tích cực",
    author: "Mùi Mực",
    desc: "Từ 'Tuổi trẻ đáng giá bao nhiêu' đến 'Đi tìm lẽ sống', Rosie đã giúp hàng ngàn bạn trẻ tìm thấy hướng đi...",
    img: banner1,
  },
  {
    id: 4,
    title: "Yuval Noah Harari – Nhà sử học thay đổi cách nhìn về loài người",
    author: "Mùi Mực",
    desc: "'Sapiens', 'Homo Deus' – những tác phẩm làm thay đổi hoàn toàn cách chúng ta hiểu về lịch sử và tương lai...",
    img: banner1,
  },
  {
    id: 5,
    title: "Ichikawa Takuji – Tác giả Nhật Bản của những câu chuyện kỳ diệu",
    author: "Mùi Mực",
    desc: "Nếu bạn đã khóc vì 'Em sẽ đến cùng cơn mưa' thì chắc chắn không thể bỏ qua Ichikawa...",
    img: banner1,
  },
  {
    id: 6,
    title: "Nguyễn Ngọc Tư – Người phụ nữ viết bằng trái tim miền Tây",
    author: "Mùi Mực",
    desc: "Cánh đồng bất tận, Sông... – những tác phẩm đong đầy yêu thương và nỗi đau của con người miền Tây sông nước...",
    img: banner1,
  },
];

const ITEMS_PER_PAGE = 6;

export default function AuthorCorner() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(authorData.length / ITEMS_PER_PAGE);
  const paginatedData = authorData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <BlogCategoryPage
      title="Góc tác giả"
      items={paginatedData}
      activeMenu="Góc tác giả"
      logoSrc={logo}
      brandName="Mùi Mực"
      followers="5K người đang theo dõi"
      facebookUrl="#"
      banners={[{ src: banner1, alt: "Banner Mùi Mực" }]}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
    />
  );
}