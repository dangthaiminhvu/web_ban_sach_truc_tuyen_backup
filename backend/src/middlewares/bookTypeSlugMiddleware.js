import mongoose from "mongoose";
import BookType from "../models/BookType.js";

// Tạo slug chuẩn hóa
function slugify(name) {
  let slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!slug) slug = "unnamed";
  return slug;
}

// Middleware generate slug duy nhất
export async function generateBookTypeSlug(req, res, next) {
  try {
    const { name } = req.body;

    if (!name) return next(); // Không có name thì bỏ qua

    const excludeId = req.params?.id ?? null;
    const baseSlug = slugify(name);

    let slug = baseSlug;
    let counter = 1;

    const query = { slug };
    if (excludeId) {
      query._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }

    while (await BookType.findOne(query)) {
      slug = `${baseSlug}-${counter}`;
      query.slug = slug;
      counter++;
    }

    req.body.slug = slug; // Gán slug vào body để route dùng
    next();
  } catch (err) {
    next(err);
  }
}
