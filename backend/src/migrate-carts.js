// migrate-carts.js
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import Account from "./models/Account.js";
import Cart from "./models/Cart.js";

const MONGODB_URI =
  "mongodb+srv://dev_user:9QIk3X4OapuTTM9Y@dinhvangmu.leonhoh.mongodb.net/WebMuiMuc?retryWrites=true&w=majority";

async function migrateCarts() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Connected to MongoDB");

    const users = await Account.find({});
    let createdCount = 0;

    for (const user of users) {
      const existingCart = await Cart.findOne({ accountId: user._id });
      if (!existingCart) {
        const newCart = new Cart({ accountId: user._id, totalAmount: 0 });
        await newCart.save();
        createdCount++;
        console.log(`Created cart for user ${user.username} (${user._id})`);
      }
    }

    console.log(`Migration complete. Total carts created: ${createdCount}`);
    process.exit(0);
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  }
}

migrateCarts();
