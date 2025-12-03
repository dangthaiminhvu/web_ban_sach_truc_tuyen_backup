import mongoose from "mongoose";

const BookTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookType",
      default: null,
    },
    slug: { type: String, unique: true, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("BookType", BookTypeSchema);
