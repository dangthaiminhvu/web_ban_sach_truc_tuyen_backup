import mongoose from "mongoose";

const verifyCodeSchema = new mongoose.Schema({
  email: { type: String, required: true },
  code: { type: String, required: true },
  type: {
    type: String,
    enum: ["FORGOT_PASSWORD", "VERIFY_ACCOUNT"],
    default: "FORGOT_PASSWORD",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: { expires: "10m" }, // Tự động xóa sau 10 phút kể từ lúc tạo
  },
});

export default mongoose.model("VerifyCode", verifyCodeSchema);
