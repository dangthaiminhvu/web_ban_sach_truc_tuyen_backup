import { Box, Tabs, Tab, Typography, styled } from "@mui/material";
import React, { useState } from "react";

// Styled Tab
const StyledTab = styled(Tab)(({ theme }) => ({
  color: "#333",
  // minWidth: 160, // Bỏ minWidth để fullWidth hoạt động
  "&.Mui-selected": {
    color: "#08A15A", // Màu xanh lá
  },
}));

const FlashSaleTabs = () => {
  const [value, setValue] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
    // TODO: Thêm logic gọi API để tải sản phẩm cho tab này
  };

  return (
    <Box sx={{ width: "100%", borderBottom: 1, borderColor: "divider" }}>
      <Tabs
        value={value}
        onChange={handleChange}
        aria-label="Flash Sale Time Slots"
        variant="fullWidth" // <-- SỬA LỖI: Căn đều 3 tab
        TabIndicatorProps={{
          style: {
            backgroundColor: "#08A15A", // Màu xanh lá
          },
        }}
      >
        <StyledTab
          label={
            <Box>
              <Typography fontWeight="bold" fontSize="1.1rem">09:00</Typography>
              <Typography fontSize="0.9rem">Sắp diễn ra</Typography>
            </Box>
          }
        />
        <StyledTab
          label={
            <Box>
              <Typography fontWeight="bold" fontSize="1.1rem">15:00</Typography>
              <Typography fontSize="0.9rem">Sắp diễn ra</Typography>
            </Box>
          }
        />
        <StyledTab
          label={
            <Box>
              <Typography fontWeight="bold" fontSize="1.1rem">21:00</Typography>
              <Typography fontSize="0.9rem">Sắp diễn ra</Typography>
            </Box>
          }
        />
      </Tabs>
    </Box>
  );
};

export default FlashSaleTabs;