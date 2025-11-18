export default function checkPermission(resource, action) {
  return (req, res, next) => {
    const role = req.user?.role;

    if (!role) {
      return res.status(403).json({ error: "Không có thông tin quyền" });
    }

    // Tìm permission của resource trong role
    const permission = role.permissions.find((p) => p.resource === resource);

    if (!role.permissions || !Array.isArray(role.permissions)) {
      return res
        .status(500)
        .json({ error: "Role chưa có thông tin permissions" });
    }

    if (!permission || !permission[action]) {
      return res
        .status(403)
        .json({ error: "Không đủ quyền thực hiện thao tác này" });
    }

    next();
  };
}
