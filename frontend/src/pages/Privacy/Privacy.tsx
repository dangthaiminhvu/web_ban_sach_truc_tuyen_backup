import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const Privacy = () => {
  return (
    <InfoPageLayout
      title="Chính sách bảo mật thông tin"
      breadcrumbItems={[{ label: "Chính sách bảo mật thông tin" }]}
    >
      <Box sx={{ textAlign: "justify", color: "#333" }}>
        {/* Mục đích */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mb: 1, fontSize: "16px" }}
        >
          Mục đích và phạm vi thu thập
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - Việc thu thập thông tin trên website / bao gồm: email, điện thoại,
            địa chỉ, tên đăng nhập, mật khẩu đăng nhập. Đây là các thông tin bắt
            buộc mà thành viên cần phải cung cấp khi muốn đăng ký và mua hàng
            trên trang của muimuc.vn để được đảm bảo quyền lợi trong quá trình
            giao dịch.
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Sau quá trình giao dịch mua bán trên webiste, muimuc.vn sẽ lưu giữ
            lại các thông tin chi tiết về đơn hàng đã thành toán của khách hàng,
            không bao gồm các thông tin về số tài khoản ngân hàng.
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Ngoài ra, muimuc.vn cũng sẽ sử dụng một số thông tin nhận diện phi
            cá nhân như: địa chỉ IP, loại trình duyệt, lượt truy cập,
            cookies,... nhằm mục đích nghiên cứu và cải tiến chất lượng cũng như
            nâng cấp các tính năng, dịch vụ mới để phù hợp với nhu cầu khách
            hàng hơn.
          </li>
          <li>
            - Các Thành viên cũng có trách nhiệm bảo mật và lưu giữ các thông
            tin và hoạt động sử dụng dịch vụ dưới tên đăng nhập, email và mật
            khẩu. Nếu có bất kì một hành vi nào vi phạm bảo mật, sử dụng trái
            phép của bên thứ ba, Thành viên cần báo ngay cho muimuc.vn để có
            biện pháp giải quyết.
          </li>
        </ul>

        {/* Phạm vi sử dụng */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Phạm vi sử dụng thông tin
        </Typography>
        <Typography paragraph sx={{ mb: 0.5 }}>
          Phạm vi sử dụng thông tin của muimuc.vn bao gồm:
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li>- Cung cấp dịch vụ mua bán sản phẩm cho thành viên.</li>
          <li>
            - Gửi thông báo về các hoạt động, chương trình tới Thành viên.
          </li>
          <li>
            - Liên lạc với Thành viên trong những trường hợp đặc biệt có liên
            quan tới giao dịch mua bán trên muimuc.vn.
          </li>
          <li>
            - Phòng tránh các hoạt động giả mạo hay phá hủy tài khoản thành
            viên.
          </li>
          <li>
            - Không ai có quyền xâm phạm thông tin thành viên trừ trường hợp có
            yêu cầu của cơ quan luật pháp bao gồm: Viện kiểm sát, tòa án nhân
            dân, cơ quan công an điều tra.
          </li>
        </ul>

        {/* Thời gian lưu trữ */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Thời gian lưu trữ thông tin
        </Typography>
        <Typography paragraph>
          Thông tin cá nhân của thành viên sẽ được lưu giữ cho tới khi có yêu
          cầu bị hủy bỏ của Thành viên hoặc các cơ quan có thẩm quyền, còn trong
          mọi trường hợp, thông tin thành viên sẽ được bảo mật trên máy chủ của
          muimuc.vn.
        </Typography>

        {/* Địa chỉ */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Địa chỉ của đơn vị thu thập và quản lý thông tin
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li>
            - Công ty TNHH Một Thành Viên Thương Mại Và Dịch Vụ Văn Hoá Mùi Mực
          </li>
          <li>
            - Địa chỉ: Phòng 501B, nhà H2 Tập thể Văn Chương, P. Khâm Thiên, Q.
            Đống Đa, Tp. Hà Nội
          </li>
          <li>- Điện thoại: 0462943819. Fax: 0439845985</li>
          <li>- Liên hệ: /lien-he/index.htm</li>
        </ul>

        {/* Phương tiện chỉnh sửa */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Phương tiện và công cụ để người dùng tiếp cận và chỉnh sửa dữ liệu cá
          nhân của mình
        </Typography>
        <Typography paragraph>
          Thành viên có thể kiểm tra và chỉnh sửa thông tin cá nhân của mình
          bằng cách đăng nhập vào tài khoản và chọn mục sửa thông tin tài khoản
          hoặc gửi yêu cầu để muimuc.vn thực hiện việc này.
        </Typography>

        {/* Cam kết bảo mật */}
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Cam kết bảo mật thông tin cá nhân khách hàng
        </Typography>
        <Typography paragraph sx={{ mb: 1 }}>
          Công ty TNHH Một Thành Viên Thương Mại Và Dịch Vụ Văn Hoá Mùi Mực cam
          kết bảo mật tuyệt đối thông tin cá nhân của Thành viên, bao gồm:
        </Typography>
        <ul
          style={{
            listStyleType: "none",
            paddingLeft: 0,
            marginBottom: "16px",
          }}
        >
          <li style={{ marginBottom: "8px" }}>
            - Không cung cấp chuyển giao, tiết lộ cho bất kì bên thứ 3 nào về
            thông tin thành viên (trừ các trường hợp pháp luật quy định) nếu
            chưa có sự đồng ý của thành viên.
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Trong trường hợp, máy chủ lưu giữ thông tin bị hacker tấn công
            khiến cho dữ liệu cá nhân của thành viên bị mất mát, muimuc.vn có
            trách nhiệm thông báo cho các cơ quan có thẩm quyền điều tra và báo
            cho thành viên biết.
          </li>
          <li style={{ marginBottom: "8px" }}>
            - Mọi thông tin của thành viên kể cả thông tin hóa đơn, kế toán
            chứng từ đều được bảo mật tuyệt đối tại khu vực lưu trữ dữ liệu an
            toàn cấp 1 của muimuc.vn.
          </li>
          <li>
            - muimuc.vn yêu cầu mọi cá nhân khi đăng ký/mua hàng trên website
            đều phải cung cấp đầy đủ và chính xác các thông tin có liên quan
            như: họ và tên, địa chỉ, email, điện thoại, số tài khoản,... và chịu
            trách nhiệm về tính pháp lý của những thông tin này. Trong trường
            hợp các thông tin của thành viên không chính xác, muimuc.vn sẽ không
            chịu trách nhiệm giải quyết các khiếu nại liên quan đến quyền lợi
            Thành viên đó.
          </li>
        </ul>
      </Box>
    </InfoPageLayout>
  );
};

export default Privacy;
