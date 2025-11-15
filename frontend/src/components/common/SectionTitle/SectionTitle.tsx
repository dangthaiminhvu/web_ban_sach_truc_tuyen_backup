import { Box, Typography, styled } from "@mui/material";

// Định nghĩa props
interface SectionTitleProps {
  title: string;
}

// Styled component cho dải băng
const TitleContainer = styled(Box)(({ theme }) => ({
  backgroundColor: "rgb(53, 135, 80)", // Màu xanh lá đậm
  color: "white",
  padding: theme.spacing(1, 3),
  display: "inline-block", // Chỉ chiếm độ rộng cần thiết
  textTransform: "uppercase",
  fontWeight: "bold",
  fontSize: "1.2rem",
  borderRadius: "4px",
  margin: theme.spacing(4, 0, 2, 0), // Cách trên, dưới
}));

const SectionTitle = ({ title }: SectionTitleProps) => {
  return (
    <TitleContainer>
      <Typography variant="h6" component="h2" sx={{ fontWeight: "bold", fontSize: "inherit" }}>
        {title}
      </Typography>
    </TitleContainer>
  );
};

export default SectionTitle;