import mongoose from "mongoose";

const AuthorSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  dateOfBirth: Date,
  email: String,
  address: String,
  gender: { type: String, enum: ["MALE", "FEMALE", "OTHER"] },
});

export default mongoose.model("Author", AuthorSchema);
