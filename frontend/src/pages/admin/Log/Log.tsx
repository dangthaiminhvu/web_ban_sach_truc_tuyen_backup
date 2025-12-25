import { Box } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import logService from "../../../services/logService";
import LogToolbar from "./components/LogToolbar/LogToolbar";
import LogTable from "./components/LogTable/LogTable";
import LogEmptyState from "./components/LogEmptyState/LogEmptyState";
import type { Log } from "../../../types/Log";

export default function LogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [isLiveTail, setIsLiveTail] = useState(false);

  const liveTailIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );

  const fetchLogs = async () => {
    setLoading(true);

    const res = await logService.getAll(1, pageSize, level);
    let data = res.data;

    // Filter search client-side:
    if (search.trim()) {
      data = data.filter((log: any) =>
        log.message.toLowerCase().includes(search.toLowerCase())
      );
    }

    setLogs(data);
    setLoading(false);
  };

  // Initial fetch
  useEffect(() => {
    fetchLogs();
  }, [level, search, pageSize]);

  // Live Tail effect
  useEffect(() => {
    if (isLiveTail) {
      // Fetch immediately
      fetchLogs();

      // Then fetch every 30 seconds
      liveTailIntervalRef.current = setInterval(() => {
        fetchLogs();
      }, 30000);
    } else {
      // Clear interval when live tail is off
      if (liveTailIntervalRef.current) {
        clearInterval(liveTailIntervalRef.current);
        liveTailIntervalRef.current = null;
      }
    }

    return () => {
      if (liveTailIntervalRef.current) {
        clearInterval(liveTailIntervalRef.current);
      }
    };
  }, [isLiveTail, level, search, pageSize]);

  return (
    <Box sx={{ bgcolor: "#000", minHeight: "100vh", color: "#fff" }}>
      <LogToolbar
        search={search}
        onSearchChange={setSearch}
        level={level}
        onLevelChange={setLevel}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        isLiveTail={isLiveTail}
        onLiveTailToggle={setIsLiveTail}
      />

      {loading ? (
        <Box sx={{ color: "#888", textAlign: "center", mt: 10 }}>
          Loading logs...
        </Box>
      ) : logs.length === 0 ? (
        <LogEmptyState />
      ) : (
        <LogTable logs={logs} />
      )}
    </Box>
  );
}
