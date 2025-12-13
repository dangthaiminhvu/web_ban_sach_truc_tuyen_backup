import mongoose from "mongoose";

const BookCoverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    imageUrl: String, //ảnh minh họa
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

BookCoverSchema.pre(/^find/, function (next) {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
  next();
});

export default mongoose.models.BookCover ||
  mongoose.model("BookCover", BookCoverSchema);
