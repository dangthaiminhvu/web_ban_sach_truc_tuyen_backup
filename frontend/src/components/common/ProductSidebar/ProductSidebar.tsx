import { Box, Button, Typography } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { bookTypeService, type BookTypeTree } from "../../../services/bookTypeService";

// Helper function để build paths từ tree 
function buildPaths(
  nodes: BookTypeTree[],
  parentPath: string = ""
): BookTypeTree[] {
  return nodes.map((node) => ({
    ...node,
    path: parentPath ? `${parentPath}/${node.slug}` : `/${node.slug}`,
    children: node.children
      ? buildPaths(
          node.children,
          parentPath ? `${parentPath}/${node.slug}` : `/${node.slug}`
        )
      : [],
  }));
}

// Helper function để extract categoryKey từ path
const getCategoryKeyFromPath = (path: string): string | null => {
  const match = path.match(/^\/products\/([^\/]+)$/);
  return match ? match[1] : null;
};

// Helper function để extract categoryKey từ path (bao gồm cả subcategory)
const getCategoryKeyFromCurrentPath = (path: string): string | null => {
  const match = path.match(/^\/products\/([^\/]+)/);
  return match ? match[1] : null;
};

export default function ProductSidebar() {
  const location = useLocation();
  const currentPath = location.pathname;
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [bookTypeTree, setBookTypeTree] = useState<BookTypeTree[]>([]);
  const [loading, setLoading] = useState(true);

  const currentCategoryKey = getCategoryKeyFromCurrentPath(currentPath);

  // Fetch book types từ API
  useEffect(() => {
    bookTypeService
      .getTree()
      .then((res) => {
        if (res.success) {
          const treeWithPaths = buildPaths(res.data);
          setBookTypeTree(treeWithPaths);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Tạo menu items từ tree (bao gồm "TRANG CHỦ" và "TẤT CẢ SẢN PHẨM")
  type SidebarMenuItem = {
    label: string;
    to: string;
    slug: string | null;
    children?: BookTypeTree[];
  };

  const sidebarMenuItems: SidebarMenuItem[] = [
    { label: "TRANG CHỦ", to: "/", slug: null },
    { label: "TẤT CẢ SẢN PHẨM", to: "/products", slug: null },
    ...bookTypeTree.map((item) => ({
      label: item.name.toUpperCase(),
      to: `/products${item.path}`,
      slug: item.slug,
      children: item.children,
    })),
  ];

  if (loading) {
    return (
      <Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            backgroundColor: "#CCCCCC",
            borderRadius: "6px 6px 0 0",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              fontSize: 16,
              padding: 1,
            }}
          >
            DANH MỤC SẢN PHẨM 
          </Typography>
        </Box>
        <Box sx={{ backgroundColor: "#ffffff", borderRadius: "0 0 6px 6px", p: 2 }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Đang tải...
          </Typography>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          backgroundColor: "#CCCCCC",
          borderRadius: "6px 6px 0 0",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 600,
            fontSize: 16,
            padding: 1,
          }}
        >
          DANH MỤC SẢN PHẨM
        </Typography>
      </Box>
      <Box sx={{ backgroundColor: "#ffffff", borderRadius: "0 0 6px 6px", p: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          {sidebarMenuItems.map((item) => {
            const categoryKey = item.slug || getCategoryKeyFromPath(item.to);
            // Chỉ dùng startsWith cho các item có children (category có subcategory)
            const isActive = item.to === currentPath || 
              (item.children && item.children.length > 0 && currentPath.startsWith(item.to + "/"));
            // Hiển thị subcategories khi đang ở category đó hoặc khi hover
            const shouldShowSubCategories =
              categoryKey &&
              item.children &&
              (categoryKey === currentCategoryKey || categoryKey === hoveredCategory);

            return (
              <Box key={item.to}>
                <Button
                  component={RouterLink}
                  to={item.to}
                  onMouseEnter={() => categoryKey && setHoveredCategory(categoryKey)}
                  onMouseLeave={() => {
                    // Giữ subcategories hiển thị nếu đang ở category đó
                    if (categoryKey !== currentCategoryKey) {
                      setHoveredCategory(null);
                    }
                  }}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    flex: 1,
                    justifyContent: "flex-start",
                    color: isActive ? "primary.main" : "text.primary",
                    fontWeight: isActive ? 600 : 400,
                    px: 1.5,
                    "&:hover": {
                      backgroundColor: "rgba(4, 109, 53, 0.1)",
                      color: "primary.main",
                    },
                  }}
                >
                  {item.label} 
                </Button>
                {/* Hiển thị subcategories khi đang ở category đó hoặc khi hover */}
                {shouldShowSubCategories && item.children && item.children.length > 0 && (
                  <Box
                    sx={{ pl: 3, display: "flex", flexDirection: "column", gap: 0.5 }}
                    onMouseEnter={() => categoryKey && setHoveredCategory(categoryKey)}
                    onMouseLeave={() => {
                      if (categoryKey !== currentCategoryKey) {
                        setHoveredCategory(null);
                      }
                    }}
                  >
                    {item.children.map((child) => {
                      const subPath = `/products${child.path}`;
                      const isSubActive = subPath === currentPath;
                      return (
                        <Button
                          key={child._id}
                          component={RouterLink}
                          to={subPath}
                          sx={{
                            textTransform: "none",
                            justifyContent: "flex-start",
                            color: isSubActive ? "primary.main" : "text.primary",
                            fontWeight: isSubActive ? 600 : 400,
                            minHeight: "auto",
                            "&:hover": {
                              backgroundColor: "rgba(4, 109, 53, 0.08)",
                              color: "primary.main",
                            },
                          }}
                        >
                          {child.name}
                        </Button>
                      );
                    })}
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

