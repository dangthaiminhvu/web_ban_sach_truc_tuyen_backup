import { useEffect } from "react";
import { Box, Typography, Divider } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const Vision = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="TẦM NHÌN"
      breadcrumbItems={[{ label: "Tầm nhìn" }]}
    >
      <Box sx={{ textAlign: "justify" }}>
        <Typography paragraph>
          Từ 2008 đến nay, hơn 11 năm nỗ lực cố gắng, Mùi Mực nhất quán và thực hiện
          thành công chiến lược xuyên suốt mang trên mình cầu nối tri thức cốt lõi
          là <strong>GIÁO DỤC</strong> và tôn chỉ{" "}
          <strong>“ƯƠM MẦM TRI THỨC”</strong> đồng hành cùng độc giả.
        </Typography>

        <Typography paragraph>
          Hòa nhịp cùng sự phát triển và đổi mới không ngừng nghỉ của xã hội nói
          chung hay ngành nghề xuất bản nói riêng, Mùi Mực liên kết chặt chẽ với
          các đối tác là các nhà xuất bản trong và ngoài nước, không ngừng nỗ lực
          khai thác và xuất bản đa dạng các dòng sách, chú trọng cả nội dung chất
          lượng và hình thức sản phẩm, tạo nên những bước đột phá trong xuất bản.
        </Typography>

        <Divider sx={{ borderStyle: "dashed", my: 3 }} />

        <Typography paragraph>
          Không chỉ vậy, Mùi Mực còn mong muốn phát huy đội ngũ cán bộ có chuyên
          môn, sáng tạo, ý chí quyết tâm và tinh thần học hỏi không ngừng. Phấn
          đấu trở thành đơn vị phát hành sách vững chãi và chuyên nghiệp, thu hút
          các tác giả trong và ngoài nước cộng tác xuất bản, cho ra đời những tác
          phẩm mang lại giá trị cao cho xã hội.
        </Typography>

        <Typography paragraph>
          Trải qua một hành trình hơn 11 năm, bước qua thời kỳ dựng xây sơ khai và
          tích lũy được nhiều kinh nghiệm quý giá, Mùi Mực luôn sẵn sàng cho một
          chặng đường phát triển tiếp theo. Với sứ mệnh{" "}
          <strong>“Ươm mầm tri thức”</strong>, Mùi Mực sẽ không ngừng hoàn thiện
          mình để đồng hành bền vững cùng độc giả và xã hội.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default Vision;
