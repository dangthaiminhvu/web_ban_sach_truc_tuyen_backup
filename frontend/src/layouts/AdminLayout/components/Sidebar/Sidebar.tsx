import React from "react";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Toolbar,
  Typography,
  Box,
} from "@mui/material";
import {
  LayoutDashboard,
  Users,
  Book,
  FileText,
  ShoppingCart,
  Wallet,
  BarChart3,
  Settings,
  FileArchive,
  ChevronDown,
  ChevronUp,
  Building2,
  LogOut,
  TicketCheckIcon,
} from "lucide-react";
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const menuItems = [
  { label: "Tổng quan", icon: <LayoutDashboard size={20} />, path: "/admin" },
  {
    label: "Tài khoản",
    icon: <Users size={20} />,
    path: "/admin/users",
  },
  {
    label: "Sách",
    icon: <Book size={20} />,
    children: [
      { label: "Danh sách", path: "/admin/books" },
      { label: "Thể loại", path: "/admin/book-types" },
      { label: "Tác giả", path: "/admin/authors" },
      { label: "Nhà xuất bản", path: "/admin/publishers" },
      { label: "Đánh giá", path: "/admin/books/review" },
    ],
  },
  {
    label: "Bài viết",
    icon: <FileText size={20} />,
    path: "/admin/posts",
  },
  {
    label: "Banner",
    icon: <TicketCheckIcon size={20} />,
    path: "/admin/banners",
  },
  {
    label: "Giao dịch",
    icon: <Wallet size={20} />,
    children: [
      { label: "Thanh toán", path: "/admin/payments" },
      { label: "Khuyến mãi", path: "/admin/promotions" },
    ],
  },
  {
    label: "Công ty",
    icon: <Building2 size={20} />,
    children: [
      { label: "Thông tin", path: "/admin/company" },
      { label: "Chi nhánh", path: "/admin/branches" },
      { label: "Phân phối", path: "/admin/distributor" },
    ],
  },
  {
    label: "Đơn hàng",
    icon: <ShoppingCart size={20} />,
    path: "/admin/orders",
  },
  {
    label: "Thống kê",
    icon: <BarChart3 size={20} />,
    path: "/admin/reports",
  },
  {
    label: "Hệ thống",
    icon: <Settings size={20} />,
    children: [
      { label: "Phân quyền", path: "/admin/permissions" },
      { label: "Nhật ký", path: "/admin/logs" },
    ],
  },
];

interface SidebarProps {
  open: boolean;
  drawerWidth: number;
}

const Sidebar: React.FC<SidebarProps> = ({ open, drawerWidth }) => {
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();
  const location = useLocation();

  const handleToggle = (label: string) => {
    setOpenMenus((prev) => ({ ...prev, [label]: !prev[label] }));
  };

  return (
    <Drawer
      variant="permanent"
      open={open}
      sx={{
        width: open ? drawerWidth : 64,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: open ? drawerWidth : 64,
          boxSizing: "border-box",
          transition: "width 0.3s ease",
          bgcolor: "background.paper",
        },
      }}
    >
      <Toolbar>
        {open ? (
          <Typography variant="h6" fontWeight="bold">
            Admin Panel
          </Typography>
        ) : (
          <Box sx={{ width: "100%", textAlign: "center" }}>
            <FileArchive size={28} />
          </Box>
        )}
      </Toolbar>

      <List sx={{ px: 1 }}>
        {menuItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            item.children?.some((c) => location.pathname === c.path);

          return (
            <Box key={item.label}>
              <ListItemButton
                onClick={() =>
                  item.children
                    ? handleToggle(item.label)
                    : navigate(item.path!)
                }
                selected={isActive}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  color: isActive ? "primary.main" : "text.primary",
                  bgcolor: isActive ? "action.selected" : "transparent",
                }}
              >
                <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
                  {item.icon}
                </ListItemIcon>
                {open && <ListItemText primary={item.label} />}
                {item.children &&
                  (openMenus[item.label] ? <ChevronUp /> : <ChevronDown />)}
              </ListItemButton>

              {/* Submenu */}
              {item.children && (
                <Collapse
                  in={openMenus[item.label]}
                  timeout="auto"
                  unmountOnExit
                >
                  <List component="div" disablePadding sx={{ pl: 4 }}>
                    {item.children.map((child) => (
                      <ListItemButton
                        key={child.path}
                        onClick={() => navigate(child.path)}
                        selected={location.pathname === child.path}
                        sx={{
                          borderRadius: 2,
                          mb: 0.5,
                          color:
                            location.pathname === child.path
                              ? "primary.main"
                              : "text.secondary",
                          bgcolor:
                            location.pathname === child.path
                              ? "action.selected"
                              : "transparent",
                        }}
                      >
                        {open && <ListItemText primary={child.label} />}
                      </ListItemButton>
                    ))}
                  </List>
                </Collapse>
              )}
            </Box>
          );
        })}

        <ListItemButton sx={{ mt: 2 }}>
          <ListItemIcon>
            <LogOut size={20} />
          </ListItemIcon>
          {open && <ListItemText primary="Đăng xuất" />}
        </ListItemButton>
      </List>
    </Drawer>
  );
};

export default Sidebar;
