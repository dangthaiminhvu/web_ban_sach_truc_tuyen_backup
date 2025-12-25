export default function checkPermission(resource, action) {
  return (req, res, next) => {
    const role = req.user?.role;

    if (!role) {
      return res.status(403).json({ error: "Không có thông tin quyền (Role)" });
    }

    // === 1. SUPER ADMIN BYPASS (Khuyên dùng) ===
    // Nếu là ADMIN thì cho qua luôn, không cần check từng quyền nhỏ lẻ.
    if (role.name === "ADMIN") {
      return next();
    }

    // === 2. Kiểm tra tính hợp lệ của permissions ===
    if (!role.permissions || !Array.isArray(role.permissions)) {
      // Thay vì lỗi 500, trả về 403 vì đây là vấn đề phân quyền
      return res
        .status(403)
        .json({ error: "Role này chưa được cấu hình danh sách quyền" });
    }

    // === 3. Tìm quyền cụ thể ===
    const permission = role.permissions.find((p) => p.resource === resource);

    // Nếu không tìm thấy resource HOẶC action tương ứng là false
    if (!permission || !permission[action]) {
      return res
        .status(403)
        .json({ error: `Bạn không có quyền ${action} trên ${resource}` });
    }

    next();
  };
}
