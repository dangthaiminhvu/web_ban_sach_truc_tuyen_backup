import { Box, Button, Typography } from "@mui/material";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useState } from "react";

type CategoryConfig = {
  label: string;
  subCategories?: Record<string, { label: string }>;
};

type SidebarMenuItem = {
  label: string;
  to: string;
};

type ProductSidebarProps = {
  categories: Record<string, CategoryConfig>;
  sidebarMenuItems: SidebarMenuItem[];
};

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

export default function ProductSidebar({ categories, sidebarMenuItems }: ProductSidebarProps) {
  const location = useLocation();
  const currentPath = location.pathname;
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  // Extract category từ currentPath để hiển thị subcategories khi đang ở category đó
  // Bao gồm cả trường hợp đang ở subcategory
  const currentCategoryKey = getCategoryKeyFromCurrentPath(currentPath);

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          backgroundColor: "#D3D3D3",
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
            const categoryKey = getCategoryKeyFromPath(item.to);
            const isActive = item.to === currentPath;
            // Hiển thị subcategories khi đang ở category đó hoặc khi hover
            const shouldShowSubCategories =
              categoryKey &&
              (categoryKey === currentCategoryKey || categoryKey === hoveredCategory);
            const subCategories = categoryKey ? categories[categoryKey]?.subCategories : undefined;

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
                {shouldShowSubCategories && subCategories && (
                  <Box
                    sx={{ pl: 3, display: "flex", flexDirection: "column", gap: 0.5 }}
                    onMouseEnter={() => categoryKey && setHoveredCategory(categoryKey)}
                    onMouseLeave={() => {
                      if (categoryKey !== currentCategoryKey) {
                        setHoveredCategory(null);
                      }
                    }}
                  >
                    {Object.entries(subCategories).map(([subKey, subValue]) => {
                      const subPath = `/products/${categoryKey}/${subKey}`;
                      const isSubActive = subPath === currentPath;
                      return (
                        <Button
                          key={subKey}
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
                          {subValue.label}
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

