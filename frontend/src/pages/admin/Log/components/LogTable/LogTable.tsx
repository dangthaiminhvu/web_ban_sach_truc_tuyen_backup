import { Box, Typography } from "@mui/material";
import type { Log } from "../../../../../types/Log";

interface Props {
  logs: Log[];
}

export default function LogTable({ logs }: Props) {
  return (
    <Box sx={{ p: 2 }}>
      {logs.map((log) => (
        <Box
          key={log._id}
          sx={{
            p: 2,
            borderBottom: "1px solid #222",
            display: "flex",
            gap: 2,
            color: "#ddd",
          }}
        >
          <Typography sx={{ minWidth: 130, color: "#888" }}>
            {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : "-"}
          </Typography>

          <Typography
            sx={{
              minWidth: 70,
              textTransform: "uppercase",
              color:
                log.level === "error"
                  ? "#ff6b6b"
                  : log.level === "warn"
                  ? "#ffd93d"
                  : "#6bc46d",
            }}
          >
            {log.level}
          </Typography>

          <Typography>
            {log.message}
            <br></br>
            {log.meta?.error}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
