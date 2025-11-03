import mongoose from "mongoose";

const AccountSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["USER", "MANAGER", "ADMIN"], default: "USER" },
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
    address: String,
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"] },
    avatarUrl: String,
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Account", AccountSchema);
