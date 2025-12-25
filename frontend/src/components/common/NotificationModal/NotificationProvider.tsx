import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  LinearProgress,
} from "@mui/material";
import ErrorIcon from "@mui/icons-material/Error";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";

type ModalType = "success" | "error" | "warning";

interface ModalState {
  open: boolean;
  type: ModalType;
  title: string;
  message: string;
}

interface ModalContextType {
  showModal: (type: ModalType, title: string, message: string) => void;
}

const NotificationContext = createContext<ModalContextType | null>(null);

export const useNotification = () => useContext(NotificationContext)!;

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [state, setState] = useState<ModalState>({
    open: false,
    type: "success",
    title: "",
    message: "",
  });
  const [progress, setProgress] = useState(100);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showModal = (type: ModalType, title: string, message: string) => {
    setState({ open: true, type, title, message });
  };

  const handleClose = () => {
    setState((prev) => ({ ...prev, open: false }));
    setProgress(100);
  };

  const renderIcon = () => {
    if (state.type === "error")
      return <ErrorIcon sx={{ fontSize: 60, color: "red" }} />;

    if (state.type === "warning")
      return <WarningIcon sx={{ fontSize: 60, color: "orange" }} />;

    return <CheckCircleIcon sx={{ fontSize: 60, color: "green" }} />;
  };

  useEffect(() => {
    const handleUserInteraction = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener("click", handleUserInteraction);
    };

    if (!state.open) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener("click", handleUserInteraction);
      return;
    }

    setProgress(100);
    const duration = 2000;
    const intervalTime = 50;
    const decrement = 100 / (duration / intervalTime);
    let currentProgress = 100;

    intervalRef.current = setInterval(() => {
      currentProgress -= decrement;
      setProgress(Math.max(currentProgress, 0));
    }, intervalTime);

    timerRef.current = setTimeout(() => {
      handleClose();
    }, duration);

    document.addEventListener("click", handleUserInteraction);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
      document.removeEventListener("click", handleUserInteraction);
    };
  }, [state.open]);

  const getBorderColor = () => {
    if (state.type === "error") return "red";
    if (state.type === "warning") return "orange";
    return "green";
  };

  return (
    <NotificationContext.Provider value={{ showModal }}>
      {children}

      <Dialog
        open={state.open}
        onClose={handleClose}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "4px", // Giảm bo góc
            border: `1px solid ${getBorderColor()}`, // Thêm viền theo loại
            boxShadow: 24, // Thêm bóng để đẹp hơn
          },
        }}
      >
        <Box
          sx={{
            textAlign: "center",
            pt: 5,
            pb: 3,
            border: `1px solid ${getBorderColor()}`, // Thêm viền nội bộ
            borderRadius: "4px", // Đồng bộ bo góc ít
          }}
        >
          {renderIcon()}

          <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>
            {state.title}
          </DialogTitle>

          <DialogContent>
            <Typography sx={{ textAlign: "center", whiteSpace: "pre-line" }}>
              {state.message}
            </Typography>
          </DialogContent>

          {/* <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              mt: 2,
              height: 6,
              borderRadius: "4px",
              backgroundColor: "grey.300",
              "& .MuiLinearProgress-bar": {
                backgroundColor: getBorderColor(),
              },
            }}
          /> */}
        </Box>
      </Dialog>
    </NotificationContext.Provider>
  );
};
