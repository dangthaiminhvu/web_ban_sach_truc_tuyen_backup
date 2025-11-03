function requireRole(roles = []) {
  return (req, res, next) => {
    const userRole = req.user?.role || "USER"; // lấy role từ verifyToken

    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: "Không đủ quyền truy cập" });
    }

    next();
  };
}

export default requireRole;
