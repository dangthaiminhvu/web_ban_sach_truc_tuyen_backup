import mongoose from "mongoose";

const BranchSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    address: String,
    phone: String,
    email: String,
    status: { type: String, enum: ["ACTIVE", "CLOSED"], default: "ACTIVE" },
  },
  { timestamps: true }
);

export default mongoose.model("Branch", BranchSchema);
