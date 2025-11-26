import { Box, Button, MenuItem, Select, TextField } from "@mui/material";
import { Search, Zap } from "lucide-react";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  level: string;
  onLevelChange: (v: string) => void;
  pageSize: number;
  onPageSizeChange: (v: number) => void;
  isLiveTail: boolean;
  onLiveTailToggle: (v: boolean) => void;
}

export default function LogToolbar({
  search,
  onSearchChange,
  level,
  onLevelChange,
  pageSize,
  onPageSizeChange,
  isLiveTail,
  onLiveTailToggle,
}: Props) {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 2,
        p: 2,
        borderBottom: "1px solid #333",
        alignItems: "center",
        bgcolor: "#000",
        flexWrap: "wrap",
      }}
    >
      {/* Log Level Filter */}
      <Select
        value={level}
        onChange={(e) => onLevelChange(e.target.value)}
        sx={{
          minWidth: 120,
          bgcolor: "#1a1a1a",
          color: "#e0e0e0",
          borderRadius: 1,
          border: "1px solid #333",
          transition: "all 0.2s ease",
          "&:hover": {
            bgcolor: "#222",
            borderColor: "#046D35",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#333",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#046D35",
          },
        }}
      >
        <MenuItem value="">All logs</MenuItem>
        <MenuItem value="info">Info</MenuItem>
        <MenuItem value="warn">Warning</MenuItem>
        <MenuItem value="error">Error</MenuItem>
      </Select>

      {/* Search */}
      <TextField
        placeholder="Search logs..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <Search size={20} style={{ marginRight: 8, color: "#81C784" }} />
          ),
        }}
        sx={{
          flexGrow: 1,
          minWidth: 250,
          bgcolor: "#1a1a1a",
          borderRadius: 1,
          border: "1px solid #333",
          transition: "all 0.2s ease",
          "& input": {
            color: "#e0e0e0",
            fontSize: "0.95rem",
          },
          "& input::placeholder": {
            color: "#666",
            opacity: 1,
          },
          "&:hover": {
            bgcolor: "#222",
            borderColor: "#046D35",
          },
          "& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#046D35",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#333",
          },
        }}
      />

      {/* Live Tail Button */}
      <Button
        variant="outlined"
        startIcon={<Zap size={18} />}
        onClick={() => onLiveTailToggle(!isLiveTail)}
        sx={{
          color: isLiveTail ? "#fff" : "#81C784",
          borderColor: isLiveTail ? "#81C784" : "#046D35",
          bgcolor: isLiveTail ? "#046D35" : "#1a1a1a",
          transition: "all 0.2s ease",
          fontWeight: 600,
          "&:hover": {
            bgcolor: "#046D35",
            borderColor: "#81C784",
            color: "#fff",
          },
        }}
      >
        {isLiveTail ? "Live tail ON" : "Live tail"}
      </Button>

      {/* Page Size */}
      <Select
        value={pageSize}
        onChange={(e) => onPageSizeChange(e.target.value as number)}
        sx={{
          minWidth: 100,
          bgcolor: "#1a1a1a",
          color: "#e0e0e0",
          borderRadius: 1,
          border: "1px solid #333",
          transition: "all 0.2s ease",
          fontSize: "0.9rem",
          "&:hover": {
            bgcolor: "#222",
            borderColor: "#046D35",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#333",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#046D35",
          },
        }}
      >
        <MenuItem value={25}>25 logs</MenuItem>
        <MenuItem value={50}>50 logs</MenuItem>
        <MenuItem value={100}>100 logs</MenuItem>
        <MenuItem value={200}>200 logs</MenuItem>
      </Select>
    </Box>
  );
}
