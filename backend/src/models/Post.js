import mongoose from "mongoose";

const PostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    content: String,
    thumbnailUrl: String,
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    type: {
      type: String,
      enum: [
        "BOOK REVIEWS",
        "NEW BOOKS",
        "RECRUITMENTS",
        "CONTESTS",
        "EVENTS",
        "PROMOTIONS",
        "READERS",
        "AUTHORS",
        "INTERNAL ACTIVITIES",
        "OTHER ACTIVITIES",
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Post", PostSchema);
