import { useEffect } from "react";
import { Box, Typography, Divider } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const Goals = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="MỤC TIÊU"
      breadcrumbItems={[{ label: "Mục tiêu" }]}
    >
      <Box sx={{ textAlign: "justify" }}>
        <Typography paragraph>
          Trong thời gian tới, Mùi Mực sẽ tiếp tục tập trung phát triển mạnh các
          mảng sách dành cho thiếu nhi, mẹ và bé, song song với việc mở rộng và
          hoàn thiện các dòng sách khác nhằm đáp ứng đa dạng nhu cầu của độc
          giả.
        </Typography>

        <Typography paragraph>
          Thời đại được phản ánh và lưu giữ thông qua từng trang sách, Mùi Mực
          luôn song hành cùng những biến chuyển của xã hội để mang tri thức đến
          với nhiều đối tượng độc giả hơn, góp phần lan tỏa giá trị của tri thức
          trong đời sống hiện đại.
        </Typography>

        <Divider sx={{ borderStyle: "dashed", my: 3 }} />

        <Typography paragraph>
          Con đường mà Mùi Mực đã lựa chọn là một hành trình dài, phía trước còn
          nhiều khó khăn và thử thách. Tuy nhiên, với tôn chỉ{" "}
          <strong>“Ươm mầm tri thức”</strong>, Mùi Mực không ngừng nỗ lực hoàn
          thiện mình để gieo những hạt mầm nhỏ bé nhưng hữu ích, chia sẻ những
          tri thức hay của nhân loại.
        </Typography>

        <Typography paragraph>
          Thông qua những nỗ lực bền bỉ ấy, Mùi Mực hướng tới việc gặt hái sự tin
          tưởng và ủng hộ lâu dài của độc giả trên khắp cả nước, từng bước khẳng
          định vị thế là đơn vị xuất bản và phát hành sách uy tín, có trách nhiệm
          với cộng đồng và xã hội.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default Goals;
