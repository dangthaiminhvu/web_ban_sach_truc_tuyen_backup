import { Box, Typography } from "@mui/material";

interface PageProps {
  title: string;
}

const PageTemplate = ({ title }: PageProps) => {
  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
      }}
    >
      <Typography variant="h4" color="primary">
        {title}
      </Typography>
    </Box>
  );
};

export default PageTemplate;
