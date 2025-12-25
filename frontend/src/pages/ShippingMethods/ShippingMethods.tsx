import { useEffect } from "react";
import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const ShippingMethods = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="Phương thức giao hàng"
      breadcrumbItems={[{ label: "Phương thức giao hàng" }]}
    >
      <Box sx={{ textAlign: "justify", color: "#333" }}>
        {/* Intro */}
        <Typography paragraph>
          muimuc.vn hợp tác với những đơn vị vận chuyển đáng tin cậy để giao
          hàng trực tiếp đến nhà khách hàng trên toàn quốc
        </Typography>

        {/* PHÍ VẬN CHUYỂN */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          A. PHÍ VẬN CHUYỂN:
        </Typography>

        {/* Miễn phí */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          1. Miễn phí vận chuyển:
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - Tất cả các đơn hàng có giá trị trên 500.000 VNĐ, muimuc.vn sẽ miễn
            phí vận chuyển trên toàn quốc.
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Khách hàng khu vực Tp. Hồ Chí Minh, Tp. Hà Nội có thể đến văn
            phòng muimuc.vn nhận hàng sẽ không tính phí vận chuyển.
          </li>
          <li style={{ paddingLeft: "16px", marginBottom: "4px" }}>
            + VP Hà Nội: Nhà số 1 Lô A7, Khu Đô Thị Đầm Trấu, Quận Hai Bà Trưng,
            Thành Phố Hà Nội
          </li>
          <li style={{ paddingLeft: "16px" }}>
            + CN Hồ Chí Minh: 33 Đỗ Thừa Tự, Phường Tân Quý, Quận Tân Phú, Thành
            Phố Hồ Chí Minh
          </li>
        </ul>

        {/* Tính phí */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          2. Tính phí vận chuyển:
        </Typography>
        <Typography paragraph sx={{ mb: 0.5 }}>
          Đối với những đơn hàng dưới 300.000 VNĐ, muimuc.vn mong khách hàng hỗ
          trợ phí vận chuyển với mức phí như sau:
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: "16px",
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "4px" }}>
            + Phụ thu 20,000 VNĐ phí giao hàng đối với khu vực thành phố Hà Nội
            và thành phố Hồ Chí Minh.
          </li>
          <li>
            + Phụ thu 30.000 VNĐ phí giao hàng đối với các tỉnh thành khác trên
            toàn quốc.
          </li>
        </ul>

        {/* BẢO HIỂM */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          B. BẢO HIỂM HÀNG HÓA:
        </Typography>
        <Typography paragraph>
          Tất cả các sản phẩm muimuc.vn gửi đến cho khách hàng thông qua đối tác
          vận chuyển đều được đảm bảo đền bù 100% giá trị hàng hóa nếu đơn hàng
          bị thất lạc.
        </Typography>

        {/* THỜI GIAN */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          C. THỜI GIAN GIAO HÀNG:
        </Typography>
        <Typography paragraph sx={{ mb: 1 }}>
          Sau khi quá trình xác nhận đơn hàng thành công, sản phẩm sẽ được giao
          đến quý khách trong khoảng thời gian sau đây:
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "4px" }}>
            - Đối với địa chỉ giao hàng tại nội thành thành phố Hồ Chí Minh, Hà
            Nội: dự kiến từ 1 - 2 ngày làm việc.
          </li>
          <li>
            - Đối với địa chỉ giao hàng tại các khu vực khác: dự kiến từ 3 - 7
            ngày làm việc tùy từng địa phương.
          </li>
        </ul>

        {/* Lưu ý */}
        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 0.5 }}>
          Lưu ý:
        </Typography>
        <ul style={{ listStyleType: "none", paddingLeft: 0 }}>
          <li style={{ marginBottom: "8px" }}>
            - Thời gian trên là thời gian dự kiến chưa bao gồm thời gian thực
            hiện đơn hàng tại đối tác vận chuyển. Thời gian giao hàng chính thức
            có thể sớm hơn hoặc trễ hơn một vài ngày tùy theo một số điều kiện
            khách quan mà muimuc.vn không thể kiểm soát được (Ví dụ: thiên tai,
            lũ lụt, hỏng hóc phương tiện...).
          </li>
          <li>
            - Trong một số trường hợp bất khả kháng, khách hàng sẽ nhận được
            hàng trong vòng 7 ngày.
          </li>
        </ul>
      </Box>
    </InfoPageLayout>
  );
};

export default ShippingMethods;
