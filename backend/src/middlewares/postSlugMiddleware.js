import mongoose from "mongoose";

/**
 * Chuẩn hóa slug
 */
export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Middleware auto-generate slug duy nhất cho cả CREATE và UPDATE
 */
export function createUniqueSlugMiddleware(Model, field = "title") {
  return async function (req, res, next) {
    try {
      const isUpdate = !!req.params?.id;
      const newTitle = req.body[field];

      // Client không bao giờ được gửi slug
      delete req.body.slug;

      // Không có title -> bỏ qua
      if (!newTitle) return next();

      if (isUpdate) {
        // ----- UPDATE CASE -----
        const existing = await Model.findById(req.params.id);
        if (!existing) return next(); // để controller trả lỗi 404

        // Nếu title không đổi -> giữ slug cũ, không làm gì
        if (existing[field] === newTitle) {
          req.body.slug = existing.slug;
          return next();
        }

        // Nếu title thay đổi -> tạo slug mới
        const baseSlug = slugify(newTitle);
        let slug = baseSlug;
        let counter = 1;

        while (await Model.findOne({ slug, _id: { $ne: req.params.id } })) {
          slug = `${baseSlug}-${counter}`;
          counter++;
        }

        req.body.slug = slug;
        return next();
      }

      // ----- CREATE CASE -----
      const baseSlug = slugify(newTitle);
      let slug = baseSlug;
      let counter = 1;

      while (await Model.findOne({ slug })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      req.body.slug = slug;
      next();
    } catch (err) {
      next(err);
    }
  };
}
