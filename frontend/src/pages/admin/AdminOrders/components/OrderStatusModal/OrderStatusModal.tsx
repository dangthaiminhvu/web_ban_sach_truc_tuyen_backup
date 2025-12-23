import React, { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  CircularProgress,
  Typography,
  Alert,
  Box,
  List,
  ListItem,
  ListItemText,
  Chip,
} from "@mui/material";
import { ArrowRight, WarningAmber } from "@mui/icons-material";
import type { Order } from "../../../../../types/Order";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { orderService } from "../../../../../services/orderService";

interface OrderStatusModalProps {
  open: boolean;
  onClose: () => void;
  order: Order | null;
  onSuccess: () => void;
}

const OrderStatusModal: React.FC<OrderStatusModalProps> = ({
  open,
  onClose,
  order,
  onSuccess,
}) => {
  const [status, setStatus] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const notification = useNotification();

  useEffect(() => {
    if (order) {
      setStatus(order.status);
    }
  }, [order]);

  // --- LOGIC TÍNH TOÁN TÁC ĐỘNG TỔNG HỢP (XỬ LÝ TOÀN BỘ LỖI ĐỎ) ---
  const impacts = useMemo(() => {
    if (!order)
      return {
        inventory: { type: "NONE", text: "Không thay đổi kho" },
        voucher: { type: "NONE", text: "" },
      };

    const oldS = order.status;
    const newS = status;
    const hasVoucher = !!order.voucherId;

    const DEDUCT_GROUP = ["PAID", "SHIPPED", "COMPLETED"];
    const NEUTRAL_GROUP = ["PENDING"];

    let inv = { type: "NONE", text: "Không thay đổi kho" };
    let vch = { type: "NONE", text: "" };

    // 1. Tính toán Kho hàng
    if (NEUTRAL_GROUP.includes(oldS) && DEDUCT_GROUP.includes(newS)) {
      inv = { type: "DEDUCT", text: "Xuất kho (Trừ số lượng sách)" };
    } else if (DEDUCT_GROUP.includes(oldS) && newS === "CANCELED") {
      inv = { type: "RESTOCK", text: "Hoàn kho (Cộng lại số lượng sách)" };
    } else if (oldS === "CANCELED" && DEDUCT_GROUP.includes(newS)) {
      inv = { type: "DEDUCT", text: "Xuất kho lại (Trừ số lượng sách)" };
    }

    // 2. Tính toán Voucher (Đồng bộ với Backend)
    if (hasVoucher) {
      if (newS === "CANCELED" && oldS !== "CANCELED") {
        vch = {
          type: "RESTOCK",
          text: "Hoàn lại 1 lượt dùng Voucher cho khách",
        };
      } else if (oldS === "CANCELED" && DEDUCT_GROUP.includes(newS)) {
        vch = {
          type: "DEDUCT",
          text: "Thu hồi (Trừ lại) 1 lượt dùng Voucher của khách",
        };
      }
    }

    return { inventory: inv, voucher: vch };
  }, [order, status]);

  const handlePreSubmit = () => {
    if (!order) return;
    if (status === order.status) {
      onClose();
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!order) return;
    setLoading(true);
    try {
      await orderService.updateStatus(order._id, status);
      notification.showModal(
        "success",
        "Thành công",
        "Cập nhật trạng thái thành công!"
      );
      onSuccess();
      setConfirmOpen(false);
      onClose();
    } catch (err: any) {
      notification.showModal(
        "error",
        "Lỗi",
        err.message || "Không thể cập nhật"
      );
      setConfirmOpen(false);
    } finally {
      setLoading(false);
    }
  };

  const renderStatusLabel = (s: string) => {
    const map: any = {
      PENDING: "CHỜ XỬ LÝ",
      PAID: "ĐÃ THANH TOÁN",
      SHIPPED: "ĐÃ GIAO HÀNG",
      COMPLETED: "HOÀN THÀNH",
      CANCELED: "ĐÃ HỦY",
    };
    return map[s] || s;
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
        <DialogTitle>Cập nhật trạng thái</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2">
            Mã đơn: <b>{order?._id}</b>
          </Typography>
          <TextField
            select
            label="Trạng thái mới"
            fullWidth
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            sx={{ mt: 2 }}
          >
            {["PENDING", "PAID", "SHIPPED", "COMPLETED", "CANCELED"].map(
              (s) => (
                <MenuItem key={s} value={s}>
                  {renderStatusLabel(s)}
                </MenuItem>
              )
            )}
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button variant="contained" onClick={handlePreSubmit}>
            Tiếp tục
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningAmber color="warning" /> Xác nhận thay đổi
        </DialogTitle>
        <DialogContent dividers>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="center"
            mb={3}
            gap={2}
          >
            <Chip label={renderStatusLabel(order?.status || "")} />
            <ArrowRight fontSize="large" color="action" />
            <Chip
              label={renderStatusLabel(status)}
              color={status === "CANCELED" ? "error" : "success"}
            />
          </Box>

          {/* Tác động kho */}
          <Typography variant="subtitle2" fontWeight="bold">
            Tác động tồn kho:
          </Typography>
          {impacts.inventory.type === "NONE" ? (
            <Alert severity="info" sx={{ mt: 1 }}>
              Không thay đổi kho.
            </Alert>
          ) : (
            <Box
              sx={{ mt: 1, border: "1px solid #ddd", borderRadius: 1, p: 1 }}
            >
              <Alert
                severity={
                  impacts.inventory.type === "RESTOCK" ? "success" : "warning"
                }
                sx={{ mb: 1 }}
              >
                {impacts.inventory.text}
              </Alert>
              <List dense>
                {order?.orderDetails?.map((detail: any, idx: number) => (
                  <ListItem key={idx}>
                    <ListItemText
                      primary={detail.productTitle || detail.book?.title}
                    />
                    <Typography
                      fontWeight="bold"
                      color={
                        impacts.inventory.type === "RESTOCK" ? "green" : "red"
                      }
                    >
                      {impacts.inventory.type === "RESTOCK" ? "+" : "-"}
                      {detail.quantity}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Box>
          )}

          {/* Tác động Voucher */}
          {impacts.voucher.type !== "NONE" && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" fontWeight="bold">
                Tác động Voucher:
              </Typography>
              <Alert
                severity={
                  impacts.voucher.type === "RESTOCK" ? "success" : "warning"
                }
                sx={{ mt: 1 }}
              >
                {impacts.voucher.text}
                <Typography variant="body2" fontWeight="bold">
                  {impacts.voucher.type === "RESTOCK"
                    ? "+1 lượt dùng"
                    : "-1 lượt dùng"}
                </Typography>
              </Alert>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Quay lại</Button>
          <Button
            variant="contained"
            onClick={handleConfirmSubmit}
            color={status === "CANCELED" ? "error" : "primary"}
          >
            {loading ? <CircularProgress size={24} /> : "Xác nhận & Lưu"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OrderStatusModal;
