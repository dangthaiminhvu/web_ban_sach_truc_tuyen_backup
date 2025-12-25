import { styled, alpha } from "@mui/material/styles";
import { InputBase } from "@mui/material";
import { Search } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const SearchBox = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.black, 0.05),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.black, 0.1),
  },
  width: "100%",
  transition: "max-width 0.3s ease",
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    width: "100%",
  },
}));

const SearchBar = () => {
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const handleSearch = () => {
    const trimmedValue = searchValue.trim();
    if (trimmedValue) {
      // Nếu có chữ: Tìm kiếm
      navigate(`/products?search=${encodeURIComponent(trimmedValue)}`);
    } else {
      // Nếu rỗng: Quay về trang danh sách mặc định
      navigate(`/products`);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <SearchBox>
      <SearchIconWrapper>
        <Search />
      </SearchIconWrapper>
      <StyledInputBase
        placeholder="Nhập từ khóa bạn muốn tìm..."
        sx={{ width: "100%" }}
        value={searchValue} // Liên kết với state
        onChange={(e) => setSearchValue(e.target.value)} // Cập nhật state khi gõ
        onKeyDown={handleKeyDown} // Bắt sự kiện nhấn phím
      />
    </SearchBox>
  );
};

export default SearchBar;
