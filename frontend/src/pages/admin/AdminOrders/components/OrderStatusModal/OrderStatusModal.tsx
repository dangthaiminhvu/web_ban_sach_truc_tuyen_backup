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
  Divider,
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

  // State cho Modal xác nhận (Modal thứ 2)
  const [confirmOpen, setConfirmOpen] = useState(false);

  const notification = useNotification();

  useEffect(() => {
    if (order) {
      setStatus(order.status);
    }
  }, [order]);

  // --- LOGIC TÍNH TOÁN TÁC ĐỘNG KHO ---
  const inventoryImpact = useMemo(() => {
    if (!order) return { type: "NONE", text: "Không thay đổi kho" };

    const oldS = order.status;
    const newS = status;

    // Nhóm trạng thái đã giữ hàng
    const DEDUCT_GROUP = ["PAID", "SHIPPED", "COMPLETED"];
    // Nhóm trạng thái chưa giữ hàng
    const NEUTRAL_GROUP = ["PENDING"];

    // Case 1: Trừ kho (Từ PENDING -> SHIPPED/PAID...)
    if (NEUTRAL_GROUP.includes(oldS) && DEDUCT_GROUP.includes(newS)) {
      return { type: "DEDUCT", text: "Xuất kho (Trừ số lượng)" };
    }

    // Case 2: Hoàn kho (Từ SHIPPED/PAID... -> CANCELED)
    if (DEDUCT_GROUP.includes(oldS) && newS === "CANCELED") {
      return { type: "RESTOCK", text: "Hoàn kho (Cộng lại số lượng)" };
    }

    // Case 3: Mở lại đơn hủy (CANCELED -> SHIPPED/PAID...)
    if (oldS === "CANCELED" && DEDUCT_GROUP.includes(newS)) {
      return { type: "DEDUCT", text: "Xuất kho lại (Trừ số lượng)" };
    }

    return { type: "NONE", text: "Chỉ đổi trạng thái, không đổi kho" };
  }, [order, status]);

  // --- LOGIC TÍNH TOÁN TÁC ĐỘNG (KHO & VOUCHER) ---
  const impacts = useMemo(() => {
    if (!order) return { inventory: null, voucher: null };

    const oldS = order.status;
    const newS = status;
    const hasVoucher = !!order.voucherId; // Kiểm tra đơn có voucher không

    // Nhóm trạng thái
    const DEDUCT_GROUP = ["PAID", "SHIPPED", "COMPLETED"];
    const NEUTRAL_GROUP = ["PENDING"];

    let inventory = { type: "NONE", text: "Không thay đổi kho" };
    let voucher = { type: "NONE", text: "" };

    // --- LOGIC KHO ---
    // Case 1: Xuất kho (PENDING -> SHIPPED...)
    if (NEUTRAL_GROUP.includes(oldS) && DEDUCT_GROUP.includes(newS)) {
      inventory = { type: "DEDUCT", text: "Xuất kho (Trừ số lượng)" };
    }
    // Case 2: Hoàn kho (SHIPPED... -> CANCELED)
    else if (DEDUCT_GROUP.includes(oldS) && newS === "CANCELED") {
      inventory = { type: "RESTOCK", text: "Hoàn kho (Cộng lại số lượng)" };

      // Nếu có voucher -> Hoàn voucher
      if (hasVoucher) {
        voucher = {
          type: "REFUND",
          text: "Voucher sẽ được hoàn lại cho khách",
        };
      }
    }
    // Case 3: Mở lại đơn hủy (CANCELED -> SHIPPED...)
    else if (oldS === "CANCELED" && DEDUCT_GROUP.includes(newS)) {
      inventory = { type: "DEDUCT", text: "Xuất kho lại (Trừ số lượng)" };

      // Nếu có voucher -> Trừ lại voucher (Backend chưa xử lý logic trừ lại khi khôi phục, nên cẩn thận)
      // *Lưu ý: Code backend hiện tại chưa có logic trừ lại voucher khi khôi phục đơn hủy.
      // Nếu bạn muốn chặt chẽ thì nên thêm vào backend hoặc chỉ cảnh báo là voucher không được tính lại.
    }
    // Case 4: Hủy đơn chưa xử lý (PENDING -> CANCELED)
    else if (NEUTRAL_GROUP.includes(oldS) && newS === "CANCELED") {
      if (hasVoucher) {
        voucher = {
          type: "REFUND",
          text: "Voucher sẽ được hoàn lại cho khách",
        };
      }
    }

    return { inventory, voucher };
  }, [order, status]);

  // Bước 1: Bấm nút Cập nhật -> Mở modal xác nhận
  const handlePreSubmit = () => {
    if (!order) return;
    if (status === order.status) {
      onClose();
      return;
    }
    setConfirmOpen(true); // Mở modal xác nhận
  };

  // Bước 2: Bấm xác nhận -> Gọi API
  const handleConfirmSubmit = async () => {
    if (!order) return;

    setLoading(true);
    try {
      await orderService.updateStatus(order._id, status);

      notification.showModal(
        "success",
        "Thành công",
        "Cập nhật trạng thái đơn hàng thành công!"
      );
      onSuccess();
      setConfirmOpen(false); // Đóng modal xác nhận
      onClose(); // Đóng modal chính
    } catch (err: any) {
      console.error(err);
      notification.showModal(
        "error",
        "Lỗi",
        err.message || "Không thể cập nhật trạng thái"
      );
      setConfirmOpen(false); // Đóng modal xác nhận để user sửa lại nếu muốn
    } finally {
      setLoading(false);
    }
  };

  // Helper render label trạng thái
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
      {/* --- MODAL 1: CHỌN TRẠNG THÁI --- */}
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="md"
        sx={{
          minHeight: "80vh",
        }}
      >
        <DialogTitle>Cập nhật trạng thái</DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" gutterBottom>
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
            <MenuItem value="PENDING">CHỜ XỬ LÝ</MenuItem>
            <MenuItem value="PAID">ĐÃ THANH TOÁN</MenuItem>
            <MenuItem value="SHIPPED">ĐÃ GIAO HÀNG</MenuItem>
            <MenuItem value="COMPLETED">HOÀN THÀNH</MenuItem>
            <MenuItem value="CANCELED">ĐÃ HỦY</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={handlePreSubmit} // Chuyển sang bước xác nhận
            disabled={loading || status === order?.status}
            color="primary"
          >
            Tiếp tục
          </Button>
        </DialogActions>
      </Dialog>

      {/* --- MODAL 2: XÁC NHẬN CHI TIẾT (CONFIRMATION) --- */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <WarningAmber color="warning" />
          Xác nhận thay đổi
        </DialogTitle>
        <DialogContent dividers>
          {/* 1. Show sự thay đổi trạng thái */}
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
              variant="filled"
            />
          </Box>

          {/* 2. Show tác động kho hàng */}
          <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
            Tác động tồn kho:
          </Typography>

          {inventoryImpact.type === "NONE" ? (
            <Alert severity="info">Không thay đổi số lượng tồn kho.</Alert>
          ) : (
            <Box
              sx={{
                border: "1px solid #ddd",
                borderRadius: 1,
                p: 1,
                bgcolor: "#f9f9f9",
              }}
            >
              <Alert
                severity={
                  inventoryImpact.type === "RESTOCK" ? "success" : "warning"
                }
                sx={{ mb: 1 }}
              >
                {inventoryImpact.text}
              </Alert>
              <List dense>
                {order?.orderDetails?.map((detail: any, index: number) => {
                  // book có thể là object (populate) hoặc string id
                  const bookTitle =
                    detail.book?.title || `Sách ID: ${detail.bookId}`;
                  const quantity = detail.quantity;
                  const sign = inventoryImpact.type === "RESTOCK" ? "+" : "-";
                  const color =
                    inventoryImpact.type === "RESTOCK" ? "green" : "red";

                  return (
                    <React.Fragment key={index}>
                      <ListItem>
                        <ListItemText
                          primary={bookTitle}
                          secondary={`Hiện tại: ${
                            detail.book?.quantity ?? "?"
                          }`}
                        />
                        <Typography fontWeight="bold" color={color}>
                          {sign}
                          {quantity} cuốn
                        </Typography>
                      </ListItem>
                      {index < (order?.orderDetails?.length || 0) - 1 && (
                        <Divider />
                      )}
                    </React.Fragment>
                  );
                })}
              </List>
            </Box>
          )}

          {/* 3. Show tác động Voucher (Nếu có) */}
          {impacts.voucher?.type === "REFUND" && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography variant="body2" fontWeight="bold">
                Thông tin Voucher:
              </Typography>
              {impacts.voucher.text}
            </Alert>
          )}

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 2, display: "block" }}
          >
            * Kiểm tra kỹ trước khi xác nhận. Hành động này sẽ ảnh hưởng trực
            tiếp đến kho hàng.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={loading}>
            Quay lại
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmSubmit}
            disabled={loading}
            color={status === "CANCELED" ? "error" : "primary"}
            autoFocus
          >
            {loading ? <CircularProgress size={24} /> : "Xác nhận & Lưu"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default OrderStatusModal;
