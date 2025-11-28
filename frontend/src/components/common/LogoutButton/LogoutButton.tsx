import { useNavigate } from "react-router-dom";
import { Link } from "@mui/material";
import { LogOut } from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";

interface LogoutButtonProps {
  variant?: "link" | "text";
  showIcon?: boolean;
  fontSize?: string;
}
 
export default function LogoutButton({
  variant = "link",
  showIcon = true,
  fontSize = "0.8rem",
}: LogoutButtonProps) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (variant === "link") {
    return (
      <Link
        component="button"
        onClick={handleLogout}
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          textDecoration: "none",
          color: "text.secondary",
          fontSize,
          "&:hover": {
            color: "primary.main",
          },
        }}
      >
        {showIcon && <LogOut size={16} />}
        Đăng xuất
      </Link>
    );
  }

  return (
    <Link
      component="button"
      onClick={handleLogout}
      sx={{
        fontSize,
        cursor: "pointer",
        textDecoration: "underline",
        color: "text.secondary",
        display: "flex",
        alignItems: "center",
        gap: 0.5,
        "&:hover": {
          color: "primary.dark",
        },
      }}
    >
      {showIcon && <LogOut size={16} />}
      Đăng xuất
    </Link>
  );
}

