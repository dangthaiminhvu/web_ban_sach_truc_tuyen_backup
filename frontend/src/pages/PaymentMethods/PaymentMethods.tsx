import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const PaymentMethods = () => {
  return (
    <InfoPageLayout
      title="Phương thức thanh toán"
      breadcrumbItems={[{ label: "Phương thức thanh toán" }]}
    >
      <Box sx={{ textAlign: "justify", color: "#333" }}>
        {/* Subtitle */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 400, mb: 3, fontSize: "18px" }}
        >
          Mùi Mực cung cấp các phương thức thanh toán như sau:
        </Typography>

        {/* Chuyển khoản */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mb: 2, fontSize: "16px" }}
        >
          I. Chuyển khoản ngân hàng
        </Typography>

        {/* Bank A */}
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            a. Ngân hàng Eximbank - chi nhánh Thủ Đô - Hà Nội
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            Chủ tài khoản: Công ty TNHH MTV TM và DV Văn Hóa Mùi Mực
            <br />
            Số tài khoản: 1702 1485 1003 641
            <br />
            Nội dung &lt;Tên người chuyển&gt; &lt;Mã đơn hàng&gt; &lt;Số
            tiền&gt;
          </Typography>
        </Box>

        {/* Bank B */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
            b. Ngân hàng BIDV - Chi nhánh Hoàn Kiếm - Hà Nội
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
            Chủ tài khoản: Công ty TNHH MTV TM và DV Văn Hóa Mùi Mực
            <br />
            Số tài khoản: 1241 000 5555 686
            <br />
            Nội dung &lt;Tên người chuyển&gt; &lt;Mã đơn hàng&gt; &lt;Số
            tiền&gt;
          </Typography>
        </Box>

        {/* Notes */}
        <Box sx={{ mb: 4 }}>
          <Typography paragraph sx={{ mb: 1 }}>
            1. Ngay sau khi chuyển khoản thành công, Quý khách vui lòng thông
            báo đến muimuc.vn thông qua một trong 2 hình thức sau:
          </Typography>
          <ul
            style={{ paddingLeft: "20px", marginBottom: "8px", marginTop: 0 }}
          >
            <li>Thông báo đến hotline: 0989 849 396 (8 giờ 30 – 17 giờ 30)</li>
            <li>
              Soạn tin nhắn theo dạng: &lt; Tên người chuyển &gt; &lt; Mã đơn
              hàng &gt; &lt; Số tiền &gt;
            </li>
          </ul>
          <Typography
            paragraph
            sx={{ mb: 1, fontStyle: "italic", fontSize: "13px", color: "#555" }}
          >
            Ví dụ: Văn Huy gửi 215,000 cho đơn hàng MLB0002159 gửi đến hotline:
            0989 849 396
          </Typography>
          <Typography paragraph sx={{ mb: 1 }}>
            2. Thời gian muimuc.vn nhận được tiền chuyển trong ngày (đối với
            cùng ngân hàng) và từ 1 đến 3 ngày (đối với chuyển khác ngân hàng).
          </Typography>
          <Typography paragraph>
            3. Phí chuyển tiền sẽ do khách hàng chịu phí. Quý khách vui lòng
            kiểm tra với ngân hàng trước khi chuyển.
          </Typography>
        </Box>

        {/* II. COD */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mb: 2, fontSize: "16px" }}
        >
          II. Thanh toán khi nhận hàng
        </Typography>
        <Typography paragraph>
          Nhân viên vận chuyển sẽ giao hàng đến quý khách tại địa chỉ mà quý
          khách đã nhập tại phần Thông tin giao hàng. Trong trường hợp quý khách
          không thể trực tiếp nhận hàng khi hàng được giao đến, vui lòng ủy thác
          cho người khác nhận hàng và thanh toán tiền thay. Phương thức thanh
          toán này có thể mất thêm phí thu hộ tùy vào khu vực giao hàng của Quý
          Khách.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default PaymentMethods;
