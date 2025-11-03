import mongoose from "mongoose";

const BannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    imageUrl: String,
    linkUrl: String,
    position: {
      type: String,
      enum: ["HOME_TOP", "HOME_MIDDLE", "SIDEBAR", "FOOTER"],
      default: "HOME_TOP",
    },
    startDate: Date,
    endDate: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Banner", BannerSchema);
