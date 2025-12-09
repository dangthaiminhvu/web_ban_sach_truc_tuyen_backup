import { useEffect } from "react";
import { Box, Typography, Divider } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const About = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="GIỚI THIỆU"
      breadcrumbItems={[{ label: "Giới thiệu" }]}
    >
      {/* (Nội dung bên trong giữ nguyên không đổi) */}
      <Box sx={{ textAlign: "justify" }}>
        <Typography paragraph>
          Có lịch sử gần chục năm gắn bó với làng xuất bản sách, Mùi Mực đã và
          đang chinh phục được ngày càng đông đảo độc giả ở mọi lứa tuổi trên cả
          nước.
        </Typography>
        <Typography paragraph>
          Được thành lập từ năm 2008, Công ty TNHH Một Thành viên Thương mại &
          Dịch vụ Văn hóa Mùi Mực có trụ sở chính tại Số 6, LK 02 - 03, Dãy B,
          KĐT Green Pearl, 387 Minh Khai, Hai Bà Trưng, TP. Hà Nội.
        </Typography>
        <Typography paragraph>
          Năm 2010, Mùi Mực mở Văn phòng đại diện tại Thành phố Hồ Chí Minh, là
          điểm mốc quan trọng cho việc đưa sách Mùi Mực tới gần hơn với độc giả
          phía Nam.
        </Typography>
        <Typography paragraph>
          Năm 2015, Văn phòng chính thức trở thành Chi nhánh tại Thành phố Hồ
          Chí Minh của Mùi Mực, địa chỉ là số 33 Đỗ Thừa Tự, phường Tân Quý,
          quận Tân Phú, Tp. Hồ Chí Minh, đã đánh dấu bước phát triển mới của Mùi
          Mực, chăm sóc hiệu quả hơn các đối tác và độc giả trên cả nước.
        </Typography>
        <Divider sx={{ borderStyle: "dashed", my: 3 }} />
        <Typography paragraph>
          Với tôn chỉ "Ươm mầm tri thức", Mùi Mực không ngừng nỗ lực hoàn thiện
          mình, để gieo những hạt mầm nhỏ bé nhưng hữu ích, chia sẻ những tri
          thức hay của nhân loại, để gặt lấy tự tin tưởng và ủng hộ của độc giả
          cả nước.
        </Typography>
        <Typography paragraph>
          Mùi Mực khởi đầu với thế mạnh là các dòng sách thiếu nhi, và là một
          trong những đơn vị xuất bản tiên phong phát triển dòng sách tâm lí,
          giáo dục trẻ, chăm sóc mẹ và bé. Những ấn phẩm thuộc chủ đề:
        </Typography>
        <ul>
          <li>Cẩm nang nuôi dạy con theo phương pháp giáo dục Montessori,</li>
          <li>Các phương pháp giáo dục con khoa học trên thế giới,</li>
          <li>Những bí quyết dạy trẻ kĩ năng sống,</li>
          <li>Nghệ thuật làm bố, làm mẹ và hiểu con,</li>
          <li>Bách khoa về dinh dưỡng, thai nghén, sinh nở, chăm sóc bé...</li>
        </ul>
        <Typography paragraph>
          Được đông đảo độc giả đón nhận, nhất là các bậc phụ huynh luôn có mong
          muốn tham khảo những tài liệu có chất lượng giúp có thêm tư liệu chăm
          sóc, giáo dục con.
        </Typography>
        <Typography paragraph>
          Liên kết chặt chẽ với các đối tác là các nhà xuất bản trong và ngoài
          nước, những tác phẩm thuộc dòng sách nuôi dạy con liên tục cập nhật
          tri thức mới của nhân loại, hướng tới trẻ em ở mọi lứa tuổi từ sơ sinh
          đến mẫu giáo, từ trẻ bắt đầu học chữ đến tuổi dậy thì, giúp cha mẹ
          giải quyết từ những vấn đề của biến động tâm sinh lí lứa tuổi đến chia
          sẻ những phương pháp giáo dục tốt nhất giúp trẻ học tốt, tự tin và
          trang bị kĩ năng sống tích cực.
        </Typography>
        <Typography paragraph>
          Không ngừng khai thác những nguồn sách tốt, liên tục đẩy mạnh những
          dòng sách rèn luyện kĩ năng sống cho trẻ, kiến thức thường thức gia
          đình, những sách phương pháp giáo dục con khoa học, Mùi Mực luôn mong
          muốn là bạn đồng hành của các bậc phụ huynh và các thầy cô giáo, chia
          sẻ những cuốn sách hay, những tri thức bổ ích.
        </Typography>
        <Typography paragraph>
          Độc giả cả nước đã rất quen thuộc và tin tưởng với những ấn phẩm thuộc
          dòng sách Mầm non và Thiếu nhi mà Mùi Mực xuất bản. Sách được chọn lọc
          về nội dung, hình thức thể hiện sinh động, bắt mắt, phù hợp với lứa
          tuổi. Những cuốn sách về kiến thức khoa học – khám phá, hay tập tô –
          vẽ, phát triển trí tuệ... đã là bạn đồng hành của bao độc giả nhí,
          được các bậc phụ huynh yên tâm lựa chọn cho con mình.
        </Typography>
        <Typography paragraph>
          Đáp ứng nhu cầu của độc giả trẻ, các nhà nghiên cứu và sinh viên, dòng
          sách Kinh doanh – Kĩ năng chọn lọc những tác phẩm tham khảo hữu ích,
          luôn được độc giả đón đọc và đánh giá cao.
        </Typography>
        <Typography paragraph>
          Hợp tác mật thiết với Nhà xuất bản Văn học, Mùi Mực liên tục phát hành
          nhưng cuốn sách hay, có hình thức đẹp mắt của Tủ sách Văn học Việt
          Nam, Văn học trong nhà trường, Văn học Nước ngoài, tạo nên những bước
          đột phá trong xuất bản.
        </Typography>
        <Divider sx={{ borderStyle: "dashed", my: 3 }} />
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            mb: 1,
            textTransform: "uppercase",
            fontSize: "16px",
          }}
        >
          THÔNG TIN LIÊN HỆ
        </Typography>
        <Typography paragraph>
          Công ty TNHH Một thành viên Thương mại & Dịch vụ Văn hóa Mùi Mực
        </Typography>
        <Typography paragraph>
          Tên giao dịch Quốc tế: Mui Muc Trading and Culture Service One Member
          Company Limited
        </Typography>
        <Typography paragraph>Tên viết tắt: MuiMuc – TDV Co.,Ltd</Typography>
        <Typography paragraph>
          Địa chỉ: Phòng 501B, Nhà H2, Tập thể Văn Chương, phường Khâm Thiên,
          quận Đống Đa, Thành phố Hà Nội
        </Typography>
        <Typography paragraph>Mã số thuế: 010 272 622 4</Typography>
        <Typography paragraph sx={{ fontWeight: 600 }}>
          Số Tài Khoản:
        </Typography>
        <ul style={{ listStyleType: "none", paddingLeft: 0 }}>
          <li>
            - Số: 170 214 851 003 641 – Ngân hàng Eximbank – Chi nhánh Thủ Đô –
            Hà Nội.
          </li>
          <li>
            - Số: 12410005555686 - Ngân Hàng Thương Mại Cổ Phần Đầu Tư và Phát
            Triển Việt Nam – Chi nhánh Hoàn Kiếm - Hà Nội
          </li>
        </ul>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, mt: 2, fontStyle: "italic" }}
        >
          - Văn phòng tại Hà Nội
        </Typography>
        <Typography paragraph>
          Địa chỉ: LK02 - 03, KĐT Green Pearl, số 378 Minh Khai, Phường Vĩnh
          Tuy, Quận Hai Bà Trưng, TP. Hà Nội
        </Typography>
        <Typography paragraph>Điện thoại: (84-4) 6294 3819</Typography>
        <Typography paragraph>Website: www.muimuc.com.vn</Typography>
        <Typography paragraph>
          Phòng truyền thông - Hotline: 0966.160.925 – Email:
          truyenthong@muimuc.com.vn
        </Typography>
        <Typography paragraph>
          Phụ trách KD Lê Trung Kiên: 0987.319.688 – 0982.665.855 - Email:
          muimuc@gmail.com
        </Typography>
        <Typography
          variant="body1"
          sx={{ fontWeight: 700, mt: 2, fontStyle: "italic" }}
        >
          - Chi nhánh tại Tp. Hồ Chí Minh
        </Typography>
        <Typography paragraph>
          Địa chỉ: 33 Đỗ Thừa Tự, P. Tân Quý, Q. Tân Phú, Thành phố Hồ Chí Minh.
        </Typography>
        <Typography paragraph>
          Điện thoại: (84-8) 6675.1142 – Fax: (84-8) 6267.8342
        </Typography>
        <Typography paragraph>Email: muimuc@gmail.com</Typography>
        <Typography paragraph>
          Liên hệ nhanh - Phụ trách KD Phạm Văn Huy: 0988.349.179
        </Typography>
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            mt: 3,
            mb: 1,
            textTransform: "uppercase",
            fontSize: "16px",
          }}
        >
          LĨNH VỰC HOẠT ĐỘNG
        </Typography>
        <ul>
          <li>
            Đại lý, mua bán, phát hành các ấn phẩm văn hóa (Trừ loại Nhà nước
            cấm).
          </li>
          <li>
            Kinh doanh văn phòng phẩm, đồ dùng học sinh và thiết bị giáo dục.
          </li>
          <li>
            In và các dịch vụ liên quan đến in (Theo quy định của pháp luật).
          </li>
          <li>Dịch vụ chế bản và sản xuất bản kẽm phục vụ việc in ấn.</li>
          <li>Môi giới thương mại, quảng cáo thương mại.</li>
          <li>Đại lý mua bán và ký gửi hàng hóa.</li>
        </ul>
      </Box>
    </InfoPageLayout>
  );
};

export default About;
