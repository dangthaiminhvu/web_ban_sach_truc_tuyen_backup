import mongoose from "mongoose";

const BookTypeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BookType",
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model("BookType", BookTypeSchema);
