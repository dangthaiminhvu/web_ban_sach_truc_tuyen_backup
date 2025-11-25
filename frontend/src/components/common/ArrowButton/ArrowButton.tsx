import React from "react";
import { IconButton } from "@mui/material";
import { styled } from "@mui/material/styles";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * ArrowButton Component
 * --------------------
 * Nút mũi tên đơn giản để điều hướng (ví dụ: carousel, slider):
 * - Hiển thị mũi tên trái hoặc phải dựa trên prop `direction`.
 * - Có hiệu ứng hover: đổi màu nền sang primary, chữ/biểu tượng đổi sang trắng.
 *
 * Props có thể truyền vào để tùy chỉnh:
 * - direction?: "left" | "right"
 *     Xác định hướng mũi tên hiển thị (mặc định: "left")
 * - onClick?: () => void
 *     Hàm callback khi người dùng click vào nút
 * - size?: number
 *     Kích thước icon mũi tên (mặc định: 20)
 *
 * Lưu ý:
 * - Màu sắc mặc định được lấy từ theme (`theme.palette.primary.main`)
 * - Nút có chiều rộng 32px, cao 48px, không bo góc, viền primary
 * - Có thể sử dụng bất kỳ ReactNode nào bên trong nếu muốn mở rộng (hiện chỉ dùng icon)
 */

interface ArrowButtonProps {
  direction?: "left" | "right";
  onClick?: () => void;
  size?: number;
}

const StyledButton = styled(IconButton)(({ theme }) => ({
  width: 32,
  height: 48,
  borderRadius: 0,
  border: `1px solid ${theme.palette.primary.main}`,
  color: theme.palette.primary.main,
  backgroundColor: "#fff",
  transition: "all 0.25s ease",
  "&:hover": {
    backgroundColor: theme.palette.primary.main,
    color: "#fff",
  },
}));

const ArrowButton: React.FC<ArrowButtonProps> = ({
  direction = "left",
  onClick,
  size = 20,
}) => {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;

  return (
    <StyledButton onClick={onClick}>
      <Icon size={size} />
    </StyledButton>
  );
};

export default ArrowButton;
