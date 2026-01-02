import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const AccountSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
    status: {
      type: String,
      enum: ["ACTIVE", "SUSPENDED", "DELETED"],
      default: "ACTIVE",
    },
    firstName: String,
    lastName: String,
    dateOfBirth: Date,
    email: { type: String, unique: true },
    phone: String,
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"] },
    avatarUrl: String,
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AccountSchema.pre(/^find/, function (next) {
  // Chỉ áp dụng khi người dùng không cố ý lọc theo status (để tránh xung đột với route /trash/deleted)
  if (this.getFilter().status === undefined) {
    // Loại trừ status DELETED
    this.where({ status: { $ne: "DELETED" } });
  }
  next();
});

AccountSchema.pre("save", async function (next) {
  // Chỉ hash lại mật khẩu nếu nó bị sửa hoặc là tạo mới
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

export default mongoose.model("Account", AccountSchema);
