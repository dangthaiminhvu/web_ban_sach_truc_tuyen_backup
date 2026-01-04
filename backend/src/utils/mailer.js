import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

console.log("CHECK EMAIL USER:", process.env.MAIL_USER);
console.log(
  "CHECK EMAIL PASS:",
  process.env.MAIL_PASS ? "Đã có pass" : "Pass đang trống"
);

const transporter = nodemailer.createTransport({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.MAIL_USER, // Email của bạn
    pass: process.env.MAIL_PASS, // Mật khẩu ứng dụng 16 ký tự
  },
  tls: {
    rejectUnauthorized: false,
  },
});

export const sendResetCodeEmail = async (email, code) => {
  const mailOptions = {
    from: `"Bookstore Support" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "Mã xác nhận đặt lại mật khẩu",
    html: `
      <h3>Bạn đã yêu cầu đặt lại mật khẩu</h3>
      <p>Mã xác nhận của bạn là: <b style="font-size: 20px; color: blue;">${code}</b></p>
      <p>Mã này sẽ hết hạn sau 10 phút. Nếu không phải bạn yêu cầu, hãy bỏ qua email này.</p>
    `,
  };
  return transporter.sendMail(mailOptions);
};

export const sendNotificationEmail = async (email, message) => {
  const mailOptions = {
    from: `"Bookstore Security" <${process.env.MAIL_USER}>`,
    to: email,
    subject: "Thông báo bảo mật tài khoản",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #d32f2f;">Thông báo thay đổi mật khẩu</h2>
        <p>${message}</p>
        <p style="color: #666; font-size: 13px; margin-top: 20px;">
          Đây là email tự động, vui lòng không trả lời.
        </p>
      </div>
    `,
  };
  return transporter.sendMail(mailOptions);
};
