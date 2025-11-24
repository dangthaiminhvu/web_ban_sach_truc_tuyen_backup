import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

import logoTrang from "../../assets/logo_xanh_dam.png";

const Contact = () => {
  return (
    <InfoPageLayout 
      title="Liên hệ" 
      breadcrumbItems={[{ label: "Liên hệ" }]}
    >
      <Box sx={{ color: "#333", fontSize: "14px", lineHeight: 1.8 }}>
        
        {/* 1. Hình ảnh Logo trung tâm */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
          <img 
            src={logoTrang} 
            alt="Mùi Mực Logo" 
            style={{ maxWidth: "100%", height: "auto", maxHeight: "200px" }} 
          />
        </Box>

        {/* 2. Thông tin công ty */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            Công ty TNHH Một Thành Viên Thương Mại & Dịch Vụ Văn Hóa Mùi Mực
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            Tên giao dịch Quốc tế: Mui Muc Trading and Culture Service One Member Company Limited
          </Typography>
          <Typography paragraph>
            Tên viết tắt: MuiMuc – TDV Co.,Ltd
          </Typography>
        </Box>

        {/* 3. Địa chỉ trụ sở & Tài khoản */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ mb: 0.5 }}>
            🔰 Địa chỉ: Phòng 501B, Nhà H2, Tập thể Văn Chương, phường Khâm Thiên, quận Đống Đa, Thành phố Hà Nội
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            ➡️ Mã số thuế: 010 272 622 4
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            🏦 Số Tài Khoản:
          </Typography>
          <Typography paragraph sx={{ mb: 0.5, pl: 3 }}>
            - Số: 170 214 851 003 641 – Ngân hàng Eximbank – Chi nhánh Thủ Đô – Hà Nội.
          </Typography>
          <Typography paragraph sx={{ pl: 3 }}>
            - Số: 94573391 – Ngân Hàng TMCP Á Châu – Chi nhánh Hà Nội.
          </Typography>
        </Box>

        {/* 4. Văn phòng Hà Nội */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            🏠 - Văn phòng tại Hà Nội
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            🔰 Địa chỉ: LK 02 - 03 khu đô thị Green Pearl, 378 Minh Khai, Hai Bà Trưng, Hà Nội
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            ☎️ Điện thoại: (84-4) 6294 3819
          </Typography>
          <Typography paragraph>
            🖱️ Website: www.muimuc.com.vn
          </Typography>
        </Box>

        {/* 5. Truyền thông */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            ✅ Phòng truyền thông - <span style={{ fontWeight: 400 }}>Hotline: 0966.160.925</span>
          </Typography>
          <Typography paragraph>
            📧 Email: truyenthong@muimuc.com.vn
          </Typography>
        </Box>

        {/* 6. Kinh doanh HN */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            ✅ Phụ trách Kinh doanh: <span style={{ fontWeight: 400 }}>Phạm Văn Huy</span>
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            ☎️ Mobile: 0987.319.688 – 0982.665.855
          </Typography>
          <Typography paragraph>
            📧 Email: kinhdoanh.pt@muimuc.com.vn
          </Typography>
        </Box>

        {/* 7. Chi nhánh HCM */}
        <Box sx={{ mb: 3 }}>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            🏠 - Chi nhánh tại Tp. Hồ Chí Minh
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            🔰 Địa chỉ: 33 Đỗ Thừa Tự, P. Tân Quý, Q. Tân Phú, Thành phố Hồ Chí Minh.
          </Typography>
          <Typography paragraph sx={{ mb: 0.5 }}>
            ☎️ Điện thoại: (84-8) 6675.1142 – Fax: (84-8) 6267.8342
          </Typography>
          <Typography paragraph>
            📧 Email: cnmuimuc@gmail.com
          </Typography>
        </Box>

        {/* 8. Kinh doanh HCM */}
        <Box>
          <Typography paragraph sx={{ fontWeight: 700, mb: 0.5 }}>
            ✅ Phụ trách Kinh doanh: <span style={{ fontWeight: 400 }}>Nguyễn Quang Tùng</span>
          </Typography>
          <Typography paragraph>
            ☎️ Mobile: 0988.349.179
          </Typography>
        </Box>

      </Box>
    </InfoPageLayout>
  );
};

export default Contact;