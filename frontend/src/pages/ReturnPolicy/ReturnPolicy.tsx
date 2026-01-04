import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const ReturnPolicy = () => {
  return (
    <InfoPageLayout
      title="Chính sách trả đổi hàng"
      breadcrumbItems={[{ label: "Chính sách trả đổi hàng" }]}
    >
      <Box sx={{ textAlign: "justify", color: "#333" }}>
        {/* Intro */}
        <Typography paragraph>
          Với mong muốn bảo vệ quyền lợi người tiêu dùng, muimuc.vn xây dựng
          chính sách đổi trả hàng dành cho những khách hàng đã đặt mua sách tại
          muimuc.vn.
        </Typography>
        <Typography paragraph>
          Khi quý khách có mong muốn đổi trả hàng, vui lòng liên hệ theo 1 trong
          2 cách:
        </Typography>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>
          <li>Gọi điện tới số Hotline: 0989 849 396</li>
          <li>
            Nhắn tin qua fanpage của muimuc.vn:
            https://www.facebook.com/muimuc.com.vn
          </li>
        </ul>

        {/* Thời gian */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          1. Thời gian đổi trả hàng
        </Typography>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          a. Đơn hàng chưa giao
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - muimuc.vn hỗ trợ đổi/ hủy đơn hàng ngay sau khi được tiếp nhận yêu
            cầu của quý khách.
          </li>
          <li>
            - Trong trường hợp đơn hàng đã được thanh toán trước mà quý khách
            muốn hủy, muimuc.vn sẽ hoàn tiền lại cho quý khách trong vòng 7 ngày
            (không tính thứ 7, chủ nhật) kể từ ngày nhận được yêu cầu.
          </li>
        </ul>

        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          b. Đơn hàng đã giao thành công
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li>
            - Thời gian đổi trả hàng trong vòng 7 ngày (không tính thứ 7, chủ
            nhật) kể từ ngày nhận được yêu cầu.
          </li>
        </ul>

        {/* Điều kiện */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          2. Điều kiện đổi trả hàng
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li>- Sản phẩm còn nguyên bao (màng co) tem mác như ban đầu.</li>
          <li>- Sản phẩm còn đầy đủ quà tặng kèm theo.</li>
          <li>- Phiếu giao hàng của muimuc.vn.</li>
        </ul>

        {/* Chính sách */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          3. Chính sách đổi trả hàng
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - Khi yêu cầu đổi, trả hàng, quý khách cần gửi kèm thông tin mã đơn
            hàng, ảnh chụp thật và tình trạng cụ thể của sản phẩm, bao gồm:
            <ul
              style={{
                listStyleType: "disc",
                paddingLeft: "20px",
                marginTop: "4px",
              }}
            >
              <li>Sách có bị rách, sờn,...</li>
              <li>Tình trạng màng co, hộp,...</li>
              <li>Quà tặng kèm theo.</li>
            </ul>
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Những sản phẩm thuộc lỗi của nhà sản xuất hoặc sai sót trong quá
            trình đóng gói, vận chuyển, sẽ được đổi trả hàng, bao gồm:
            <ul
              style={{
                listStyleType: "disc",
                paddingLeft: "20px",
                marginTop: "4px",
              }}
            >
              <li>
                Sách thiếu trang, bị bong tróc gáy, sách bị in nhầm, mực
                nhòe,...
              </li>
              <li>Gửi nhầm, thừa hoặc thiếu sách.</li>
              <li>Sản phẩm bị bóp méo, rách,... do quá trình vận chuyển</li>
            </ul>
          </li>
          <li>
            - Những sản phẩm bị hỏng do quý khách hay do đặt nhầm, khách không
            ưng sản phẩm vì nội dung,... muimuc.vn sẽ không hỗ trợ đổi, trả.
          </li>
        </ul>

        {/* Cách thức */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          4. Cách thức đổi, trả hàng
        </Typography>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          a. Cách thức đổi hàng
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - Nếu do lỗi trong quá trình đóng gói của muimuc.vn, khi tiếp nhận
            yêu cầu, Mùi Mực sẽ gửi lại sản phẩm cho quý khách. Quý khách vui
            lòng đóng gói sản phẩm như khi nhận được hàng và gửi về Mùi Mực
            trong vòng 3 ngày theo các địa chỉ sau:
          </li>
          <li style={{ paddingLeft: "16px", marginBottom: "4px" }}>
            + Khu vực miền bắc: Số 6, LK02.03, Dãy B, KĐT Green Pearl, số 378
            Minh Khai. Người nhận: Ms Thủy - 0989 849 396
          </li>
          <li style={{ paddingLeft: "16px", marginBottom: "8px" }}>
            + Khu vực miền Nam: Số 33 Đỗ Thừa Tự, P. Tân Quý, Q. Tân Phú, Hồ Chí
            Minh. Người nhận: Mrs Thảo – 02866751142
          </li>
          <li>
            - Chi phí vận chuyển sẽ do muimuc.vn hỗ trợ nếu do lỗi sản phẩm của
            Mùi Mực.
          </li>
        </ul>
        <Typography paragraph>
          Quý khách có thể liên hệ qua Hotline: 0989 849 396 để được hỗ trợ chi
          tiết và nhanh chóng.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default ReturnPolicy;
