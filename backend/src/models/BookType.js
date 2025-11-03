import mongoose from "mongoose";

const BookTypeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  parent: { type: String },
});

export default mongoose.model("BookType", BookTypeSchema);
