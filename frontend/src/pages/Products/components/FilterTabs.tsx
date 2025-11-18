import { Tabs, Tab } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export type FilterTabItem = {
  label: string;
  value: string;
  to?: string; // Nếu có to, Tab sẽ sử dụng RouterLink
};

type FilterTabsProps = {
  tabs: FilterTabItem[];
  value: string;
  onChange?: (event: React.SyntheticEvent, newValue: string) => void;
  sx?: object;
  useRouterLink?: boolean; // Nếu true, sẽ sử dụng RouterLink cho tất cả tabs
  getLinkPath?: (tabValue: string) => string; // Function để tạo link path từ tab value
};

export default function FilterTabs({
  tabs,
  value,
  onChange,
  sx,
  useRouterLink = false,
  getLinkPath,
}: FilterTabsProps) {
  const defaultSx = {
    minHeight: "auto",
    "& .MuiTab-root": {
      minHeight: "auto",
      padding: "6px 12px",
      fontSize: 13,
      textTransform: "none",
      fontWeight: 500,
    },
  };

  const mergedSx = sx ? { ...defaultSx, ...sx } : defaultSx;

  return (
    <Tabs value={value} onChange={onChange} sx={mergedSx}>
      {tabs.map((tab) => {
        const tabProps: any = {
          key: tab.value,
          label: tab.label,
          value: tab.value,
        };

        // Nếu có to trong tab hoặc useRouterLink = true, sử dụng RouterLink
        if (tab.to || (useRouterLink && getLinkPath)) {
          const linkPath = tab.to || getLinkPath?.(tab.value);
          if (linkPath) {
            tabProps.component = RouterLink;
            tabProps.to = linkPath;
          }
        }

        return <Tab {...tabProps} />;
      })}
    </Tabs>
  );
}

