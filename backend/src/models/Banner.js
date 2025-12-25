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
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BannerSchema.pre(/^find/, function (next) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

export default mongoose.model("Banner", BannerSchema);
