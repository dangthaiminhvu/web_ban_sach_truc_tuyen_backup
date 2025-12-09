import { useEffect } from "react";
import { Box, Typography } from "@mui/material";
import InfoPageLayout from "../../components/common/InfoPageLayout";

const Terms = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <InfoPageLayout
      title="ĐIỀU KHOẢN SỬ DỤNG"
      breadcrumbItems={[{ label: "Điều khoản sử dụng" }]}
    >
      <Box sx={{ textAlign: "justify" }}>
        <Typography paragraph>
          Chào mừng quý khách đến mua sắm tại muimuc.vn. Sau khi truy cập vào
          website muimuc.vn để tham khảo hoặc mua sắm, quý khách đã đồng ý tuân
          thủ và ràng buộc với những quy định của muimuc.vn. Vui lòng xem kỹ các
          quy định và hợp tác với chúng tôi để xây dựng 1 website muimuc.vn ngày
          càng thân thiện và phục vụ tốt những yêu cầu của chính quý khách.
          Ngoài ra, nếu có bất cứ câu hỏi nào về những thỏa thuận trên đây, vui
          lòng email cho chúng tôi qua địa chỉ truyenthong@muimuc.com.vn.
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Tài khoản của khách hàng
        </Typography>
        <Typography paragraph>
          Khi sử dụng dịch vụ muimuc.vn, quý khách sẽ cung cấp cho chúng tôi
          thông tin về địa chỉ email, mật khẩu và họ tên để có được 1 tài khoản
          tại đây. Việc sử dụng và bảo mật thông tin tài khoản là trách nhiệm và
          quyền lợi của quý khách khi sử dụng muimuc.vn. Ngoài ra, những thông
          tin khác trong tài khoản như tên tuổi, địa chỉ.... là những thông tin
          sẽ giúp muimuc.vn phục vụ quý khách tốt nhất. Trong trường hợp thông
          tin do quý khách cung cấp không đầy đủ hoặc sai dẫn đến việc không thể
          giao hàng cho quý khách, chúng tôi có quyền đình chỉ hoặc từ chối phục
          vụ, giao hàng mà không phải chịu bất cứ trách nhiệm nào đối với quý
          khách. Khi có những thay đổi thông tin của quý khách, vui lòng cập
          nhật lại thông tin trong tài khoản tại muimuc.vn. Quý khách phải giữ
          kín mật khẩu và tài khoản, hoàn toàn chịu trách nhiệm đối với tất cả
          các hoạt động diễn ra thông qua việc sử dụng mật khẩu hoặc tài khoản
          của mình. Quý khách nên đảm bảo thoát khỏi tài khoản tại muimuc.vn sau
          mỗi lần sử dụng để bảo mật thông tin của mình
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Quyền lợi bảo mật thông tin của khách hàng
        </Typography>
        <Typography paragraph>
          Khi sử dụng dịch vụ tại website muimuc.vn, quý khách được đảm bảo rằng
          những thông tin cung cấp cho chúng tôi sẽ chỉ được dùng để nâng cao
          chất lượng dịch vụ dành cho khách hàng của muimuc.vn và sẽ không được
          chuyển giao cho 1 bên thứ ba nào khác vì mục đích thương mại. Thông
          tin của quý khách tại muimuc.vn sẽ được chúng tôi bảo mật và chỉ trong
          trường hợp pháp luật yêu cầu, chúng tôi sẽ buộc phải cung cấp những
          thông tin này cho các cơ quan pháp luật.
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Trách nhiệm của khách hàng khi sử dụng dịch vụ của muimuc.vn
        </Typography>
        <Typography paragraph>
          Quý khách tuyệt đối không được sử dụng bất kỳ công cụ, phương pháp nào
          để can thiệp, xâm nhập bất hợp pháp vào hệ thống hay làm thay đổi cấu
          trúc dữ liệu tại website muimuc.vn. Quý khách không được có những hành
          động ( thực hiện, cổ vũ) việc can thiệp, xâm nhập dữ liệu của
          muimuc.vn cũng như hệ thống máy chủ của chúng tôi. Ngoài ra, xin vui
          lòng thông báo cho quản trị web của muimuc.vn ngay khi quý khách phát
          hiện ra lỗi hệ thống theo số điện thoại (84-4) 6294 3819 - (84-4) 3984
          5996 hoặc email truyenthong@muimuc.com.vn.
        </Typography>
        <Typography paragraph>
          Quý khách không được đưa ra những nhận xét, đánh giá có ý xúc phạm,
          quấy rối, làm phiền hoặc có bất cứ hành vi nào thiếu văn hóa đối với
          người khác. Không nêu ra những nhận xét có tính chính trị ( tuyên
          truyền, chống phá, xuyên tạc chính quyền), kỳ thị tôn giáo, giới tính,
          sắc tộc.... Tuyệt đối cấm mọi hành vi mạo nhận, cố ý tạo sự nhầm lẫn
          mình là một khách hàng khác hoặc là thành viên Ban Quản Trị muimuc.vn
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontWeight: 700, mt: 3, mb: 1, fontSize: "16px" }}
        >
          Trách nhiệm và quyền lợi của muimuc.vn
        </Typography>
        <Typography paragraph>
          Trong trường hợp có những phát sinh ngoài ý muốn hoặc trách nhiệm của
          mình, muimuc.vn sẽ không chịu trách nhiệm về mọi tổn thất phát sinh.
          Ngoài ra, chúng tôi không cho phép các tổ chức, cá nhân khác quảng bá
          sản phẩm tại website muimuc.vn mà chưa có sự đồng ý bằng văn bản từ
          muimuc.vn. Các thỏa thuận và quy định trong Điều khoản sử dụng có thể
          thay đổi vào bất cứ lúc nào nhưng sẽ được muimuc.vn thông báo cụ thể
          trên website muimuc.vn.
        </Typography>
      </Box>
    </InfoPageLayout>
  );
};

export default Terms;
