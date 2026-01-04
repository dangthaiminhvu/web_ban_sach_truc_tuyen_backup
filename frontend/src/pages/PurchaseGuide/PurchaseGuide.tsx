import { Box, Typography, Divider } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const PurchaseGuide = () => {
  return (
    <InfoPageLayout
      title="HƯỚNG DẪN MUA HÀNG"
      breadcrumbItems={[{ label: "Hướng dẫn mua hàng" }]}
    >
      <Box sx={{ textAlign: "justify" }}>
        {/* Subtitle đậm */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            mb: 3,
            textTransform: "uppercase",
            fontSize: "16px",
          }}
        >
          BẠN VUI LÒNG LÀM THEO CÁC BƯỚC SAU ĐÂY ĐỂ ĐĂNG KÝ MUA HÀNG TRÊN
          WEBSITE MUIMUC.VN:
        </Typography>

        <Divider sx={{ mb: 3 }} />

        {/* BƯỚC 1 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          BƯỚC 1: TRUY CẬP VÀO WEBSITE MUIMUC.VN TÌM MÓN HÀNG MUỐN MUA THEO CÁC
          CÁCH SAU:
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Sử dụng công cụ tìm kiếm, gõ tên sản phẩm muốn mua</li>
          <li>Xem các danh mục sách có trong Menu Mùi Mực</li>
          <li>Tìm kiếm, xem lại những sản phẩm vừa xem</li>
          <li>
            Click vào Slide để tham khảo các chương trình khuyến mại HOT nhất
            đang hoặc sắp diễn ra
          </li>
        </ul>

        <Divider sx={{ my: 2 }} />

        {/* BƯỚC 2 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          BƯỚC 2: VÀO CHI TIẾT SẢN PHẨM CẦN MUA, THỰC HIỆN THAO TÁC "MUA HÀNG"
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "8px" }}>
          <li>Thêm sản phẩm vào giỏ hàng của bạn</li>
          <li>Xem thông tin chi tiết sản phẩm</li>
        </ul>
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 1 }}>
          Trong phần chi tiết sản phẩm, bạn có thể tìm hiểu mọi thứ về sản phẩm
          mà mình đang quan tâm:
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Thông tin chi tiết về sản phẩm bạn đang xem</li>
          <li>Xem trước nội dung sản phẩm</li>
          <li>Thông tin hình ảnh của sản phẩm</li>
          <li>
            Bạn có thể chọn số lượng sản phẩm muốn mua và thêm vào giỏ hàng
          </li>
          <li>
            Mô tả cụ thể nội dung, tính năng sản phẩm. Và phần bình luận về sản
            phẩm
          </li>
        </ul>

        <Divider sx={{ my: 2 }} />

        {/* BƯỚC 3 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          BƯỚC 3: THÊM, SỬA, XÓA CÁC SẢN PHẨM CÓ TRONG GIỎ HÀNG
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Danh sách sản phẩm có trong giỏ hàng của bạn</li>
          <li>
            Bạn có thể thêm số lượng sản phẩm, hoặc xóa bỏ sản phẩm khỏi đơn
            hàng
          </li>
          <li>Tổng số tiền các sản phẩm trong giỏ hàng</li>
          <li>Click để tiếp tục tìm kiếm và chọn mua các sản phẩm khác</li>
          <li>
            Ghi chú cho đơn hàng của bạn (thời gian nhận hàng, số điện thoại dự
            phòng v.v)
          </li>
          <li>Tiến hành thanh toán đơn hàng</li>
        </ul>

        <Divider sx={{ my: 2 }} />

        {/* BƯỚC 4 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          BƯỚC 4: TIẾN HÀNH THANH TOÁN
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Nhập đầy đủ thông tin người nhận hàng</li>
          <li>Sử dụng mã giảm giá (nếu có)</li>
          <li>
            Tổng tiền các sản phẩm, tiền vận chuyển và Tổng tiền của đơn hàng
          </li>
          <li>Chọn "Giao hàng tận nơi", chọn Tỉnh/Thành phố và Quận/Huyện</li>
          <li>
            Chọn "Nhận tại cửa hàng" nếu bạn muốn đến mua trực tiếp (Freeship)
          </li>
        </ul>

        <Divider sx={{ my: 2 }} />

        {/* BƯỚC 5 */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
          BƯỚC 5: CHỌN PHƯƠNG THỨC THANH TOÁN
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Phương thức vận và phí vận chuyển</li>
          <li>Phí vận chuyển do shop quy định</li>
          <li>Chọn phương thức thanh toán</li>
          <li style={{ listStyleType: "none" }}>
            A) Nhận hàng và thanh toán tận nơi
          </li>
          <li style={{ listStyleType: "none" }}>
            B) Thanh toán qua TK Ngân hàng
          </li>
          <li>Quay lại giỏ hàng</li>
          <li>Hoàn tất đơn hàng</li>
        </ul>
      </Box>
    </InfoPageLayout>
  );
};

export default PurchaseGuide;
