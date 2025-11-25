import mongoose from "mongoose";

const AuthorSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    dateOfBirth: Date,
    email: String,
    address: String,
    gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"] },
  },
  { timestamps: true }
);

export default mongoose.model("Author", AuthorSchema);
