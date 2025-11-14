export default function checkPermission(resource, action) {
  return (req, res, next) => {
    const role = req.user?.role;
    console.log(">>> Role in checkPermission:", JSON.stringify(role, null, 2));

    if (!role) {
      return res.status(403).json({ error: "Không có thông tin quyền" });
    }

    // Tìm permission của resource trong role
    const permission = role.permissions.find((p) => p.resource === resource);

    if (!permission || !permission[action]) {
      return res
        .status(403)
        .json({ error: "Không đủ quyền thực hiện thao tác này" });
    }

    next();
  };
}
