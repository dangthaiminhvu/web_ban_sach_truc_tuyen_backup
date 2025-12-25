import mongoose from "mongoose";
import Post from "./models/Post.js";

// --- Hàm generateSlug đúng chuẩn bạn đang xài ---
function generateSlug(text) {
  return text
    .toLowerCase()
    .normalize("NFD") // tách dấu tiếng Việt
    .replace(/[\u0300-\u036f]/g, "") // xóa dấu
    .replace(/[^a-z0-9\s-]/g, "") // bỏ ký tự đặc biệt
    .trim()
    .replace(/\s+/g, "-"); // thay space bằng "-"
}

// --- Tự tạo slug duy nhất ---
async function generateUniqueSlug(baseSlug, postId = null) {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await Post.findOne({
      slug,
      _id: { $ne: postId }, // nếu update, bỏ qua chính nó
    });

    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

// ================================
//     CHẠY CẬP NHẬT TOÀN BỘ
// ================================
async function run() {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(
      "mongodb+srv://dev_user:9QIk3X4OapuTTM9Y@dinhvangmu.leonhoh.mongodb.net/WebMuiMuc?retryWrites=true&w=majority"
    ); // đổi sang DB của bạn

    const posts = await Post.find({});
    console.log(`🔍 Found ${posts.length} posts`);

    for (const post of posts) {
      const newBaseSlug = generateSlug(post.title);
      const newSlug = await generateUniqueSlug(newBaseSlug, post._id);

      if (post.slug === newSlug) {
        console.log(`✔ Skipped (no change): ${post.title}`);
        continue;
      }

      console.log(`↻ Updating slug: "${post.title}" → ${newSlug}`);
      post.slug = newSlug;
      await post.save();
    }

    console.log("🎉 Done updating all post slugs!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err);
    process.exit(1);
  }
}

run();
