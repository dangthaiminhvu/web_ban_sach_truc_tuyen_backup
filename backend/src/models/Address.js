import mongoose from "mongoose";

const AddressSchema = new mongoose.Schema(
  {
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Account",
      required: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Đảm bảo chỉ có một địa chỉ mặc định cho mỗi account
AddressSchema.pre("save", async function (next) {
  if (this.isDefault && this.isNew) {
    // Nếu địa chỉ mới được đặt làm mặc định, bỏ mặc định của các địa chỉ khác
    await mongoose.model("Address").updateMany(
      { accountId: this.accountId, _id: { $ne: this._id } },
      { $set: { isDefault: false } }
    );
  }
  next();
});

AddressSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (update?.isDefault === true) {
    const doc = await this.model.findOne(this.getQuery());
    if (doc) {
      await mongoose.model("Address").updateMany(
        { accountId: doc.accountId, _id: { $ne: doc._id } }, 
        { $set: { isDefault: false } }
      );
    }
  }
  next();
});

export default mongoose.model("Address", AddressSchema);

