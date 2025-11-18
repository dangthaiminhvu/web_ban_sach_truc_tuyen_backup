import { Box, Typography, styled } from "@mui/material";

// Định nghĩa props
interface SectionTitleProps {
  title: string;
}

// Styled component cho dải băng
const TitleContainer = styled(Box)(({ theme }) => ({
  backgroundColor: "#026E36",
  color: "white",
  padding: theme.spacing(2, 3),
  display: "flex",
  alignItems: "center", 
  justifyContent: "center",
  textTransform: "uppercase",
  fontWeight: "bold",
  fontSize: "1.5rem",
  borderRadius: "8px",
  width: "100%",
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