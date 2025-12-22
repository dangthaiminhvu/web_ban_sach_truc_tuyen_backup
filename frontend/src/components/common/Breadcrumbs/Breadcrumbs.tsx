import { Breadcrumbs as MuiBreadcrumbs, Button, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export type BreadcrumbItem = {
  label: string;
  to?: string;
  state?: any; 
};

type BreadcrumbsProps = {
  items?: BreadcrumbItem[]; // Các items bổ sung sau "Trang chủ"
  sx?: object;
};

export default function Breadcrumbs({ items = [], sx }: BreadcrumbsProps) {
  // Luôn bắt đầu với "Trang chủ"
  const allItems: BreadcrumbItem[] = [
    { label: "Trang chủ", to: "/" },
    ...items,
  ];

  return (
    // Khi gọi sx không được cung cấp, mặc định là { mb: 2 }
    <MuiBreadcrumbs sx={sx || { mb: 2 }}>
      {allItems.map((item, index) => {
        const isLast = index === allItems.length - 1;
        
        // Item cuối cùng hiển thị như text thuần (không có link)
        if (isLast || !item.to) {
          return (
            <Typography key={index} color="text.secondary" >
              {item.label}
            </Typography>
          );
        }

        // Các item khác hiển thị như link
        return (
          <Button
            key={index}
            component={RouterLink}
            to={item.to}
            state={item.state}
            size="small"
            sx={{ textTransform: "none" }}
          >
            <Typography color="text.primary">{item.label}</Typography>
          </Button>
        );
      })}
    </MuiBreadcrumbs>
  );
}