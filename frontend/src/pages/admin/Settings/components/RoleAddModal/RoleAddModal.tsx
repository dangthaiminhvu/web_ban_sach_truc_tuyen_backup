import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Typography,
  Box,
  CircularProgress,
} from "@mui/material";

type PermissionAction = "create" | "read" | "update" | "delete";

interface Props {
  open: boolean;
  onClose: () => void;
  roleName: string;
  setRoleName: (value: string) => void;
  resources: string[];
  permissions: Record<
    string,
    { create: boolean; read: boolean; update: boolean; delete: boolean }
  >;
  handleCheckboxChange: (resource: string, action: PermissionAction) => void;
  handleSaveRole: () => void;
  editingRole?: boolean;
  loading?: boolean; // 1. Thêm prop loading
}

const RoleAddModal: React.FC<Props> = ({
  open,
  onClose,
  roleName,
  setRoleName,
  resources,
  permissions,
  handleCheckboxChange,
  handleSaveRole,
  editingRole,
  loading = false, // Default false
}) => {
  // 2. State lỗi để validate tên role
  const [error, setError] = useState("");

  const onSave = () => {
    if (!roleName.trim()) {
      setError("Tên Role không được để trống");
      return;
    }
    handleSaveRole();
  };

  // Hàm viết hoa chữ cái đầu cho đẹp (products -> Products)
  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{
        sx: { height: "80vh" },
      }}
    >
      <DialogTitle>
        {editingRole ? "Chỉnh sửa Role" : "Tạo Role mới"}
      </DialogTitle>

      <DialogContent dividers>
        <TextField
          label="Tên Role"
          fullWidth
          margin="normal"
          value={roleName}
          onChange={(e) => {
            setRoleName(e.target.value);
            if (error) setError(""); // Xóa lỗi khi người dùng gõ lại
          }}
          required
          error={!!error} // Hiển thị viền đỏ
          helperText={error} // Hiển thị dòng thông báo lỗi
        />

        <Typography variant="subtitle1" mt={2} fontWeight="bold">
          Phân quyền tài nguyên
        </Typography>

        {resources.map((r) => (
          <Box key={r} mb={2} borderBottom="1px solid #eee" pb={1}>
            <Typography variant="body2" fontWeight={600} color="primary">
              {capitalize(r)} {/* Hiển thị tên đẹp hơn */}
            </Typography>
            <FormGroup row>
              {(["create", "read", "update", "delete"] as const).map(
                (action) => (
                  <FormControlLabel
                    key={action}
                    control={
                      <Checkbox
                        size="small"
                        checked={permissions[r]?.[action] || false}
                        onChange={() => handleCheckboxChange(r, action)}
                      />
                    }
                    label={capitalize(action)} // Viết hoa chữ đầu (Create, Read...)
                  />
                )
              )}
            </FormGroup>
          </Box>
        ))}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Hủy
        </Button>
        <Button
          variant="contained"
          onClick={onSave} // Gọi hàm wrapper để validate trước
          disabled={loading} // Khóa nút khi đang lưu
          startIcon={
            loading ? <CircularProgress size={20} color="inherit" /> : null
          }
        >
          {loading ? "Đang lưu..." : "Lưu"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoleAddModal;
