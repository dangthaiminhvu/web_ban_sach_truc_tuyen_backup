import React from "react";
import { IconButton } from "@mui/material";
import { styled } from "@mui/material/styles";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface ArrowButtonProps {
  direction?: "left" | "right";
  onClick?: () => void;
  size?: number;
}

const StyledButton = styled(IconButton)(({ theme }) => ({
  width: 32, // chiều ngang
  height: 48, // chiều cao
  borderRadius: 0, // không bo góc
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
