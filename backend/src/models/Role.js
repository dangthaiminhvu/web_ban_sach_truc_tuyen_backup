import mongoose from "mongoose";

const PermissionSchema = new mongoose.Schema({
  resource: { type: String, required: true }, // ví dụ: "accounts", "books"
  create: { type: Boolean, default: false },
  read: { type: Boolean, default: false },
  update: { type: Boolean, default: false },
  delete: { type: Boolean, default: false },
});

const RoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      uppercase: true, // ví dụ: ADMIN, MANAGER
    },
    permissions: [PermissionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Role", RoleSchema);
