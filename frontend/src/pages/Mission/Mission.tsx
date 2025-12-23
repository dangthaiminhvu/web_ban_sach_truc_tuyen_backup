import { useEffect } from "react";
import { Box, Typography, Divider } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const Mission = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="SỨ MỆNH"
      breadcrumbItems={[{ label: "Sứ mệnh" }]}
    >
      <Box sx={{ textAlign: "justify" }}>
        <Typography paragraph>
          Đặt tôn chỉ <strong>“Ươm mầm tri thức”</strong> làm đích đến cuối cùng,
          Mùi Mực không ngừng nỗ lực và cẩn trọng hoàn thiện mình trong tinh thần
          cầu thị, để gieo những hạt mầm nhỏ bé nhưng hữu ích, chia sẻ những tri
          thức hay của nhân loại, gặt lấy sự tin tưởng và sự ủng hộ của độc giả
          trên toàn quốc.
        </Typography>

        <Typography paragraph>
          Mùi Mực cũng không ngừng khai thác những nguồn sách tốt, phát triển đa
          dạng các dòng sách, chọn lọc cẩn trọng về nội dung và sáng tạo trong
          hình thức thể hiện. Mùi Mực mong muốn trở thành người bạn đồng hành
          đáng tin cậy của các bậc phụ huynh và thầy cô giáo trong hành trình nuôi
          dạy và bồi dưỡng thế hệ trẻ.
        </Typography>

        <Divider sx={{ borderStyle: "dashed", my: 3 }} />

        <Typography paragraph>
          Bên cạnh đó, Mùi Mực còn xây dựng những “tủ sách” chuyên biệt nhằm trang
          bị cho thế hệ trẻ nhiều kiến thức bổ ích, đồng thời giúp các em trau
          dồi những kỹ năng cần thiết trong cuộc sống hiện đại.
        </Typography>

        <Typography paragraph>
          Hiện nay, Mùi Mực đã và đang tiếp tục đẩy mạnh hoạt động sáng tạo và sản
          xuất, góp phần tích cực vào sự nghiệp phát triển{" "}
          <strong>“văn hóa đọc”</strong>, đáp ứng yêu cầu nâng cao dân trí và bồi
          dưỡng con người trong bối cảnh Việt Nam ngày càng hội nhập sâu rộng
          vào nền văn hóa và kinh tế tri thức của thế giới.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default Mission;
