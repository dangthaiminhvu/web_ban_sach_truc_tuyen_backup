import mongoose from "mongoose";

const PublisherSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    address: String,
    phone: String,
    email: String,
    taxCode: String,
  },
  { timestamps: true }
);

export default mongoose.model("Publisher", PublisherSchema);
