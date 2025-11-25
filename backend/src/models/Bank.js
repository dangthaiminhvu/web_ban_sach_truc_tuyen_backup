import mongoose from "mongoose";

const BankSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    bankName: { type: String, required: true },
    branchName: String,
    accountName: String,
    accountNumber: String,
    swiftCode: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Bank", BankSchema);
