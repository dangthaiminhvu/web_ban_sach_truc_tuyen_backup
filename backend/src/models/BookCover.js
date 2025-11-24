import mongoose from "mongoose";

const BookCoverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    imageUrl: String, //ảnh minh họa
  },
  { timestamps: true }
);

export default mongoose.models.BookCover ||
  mongoose.model("BookCover", BookCoverSchema);
