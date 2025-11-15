import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  FormGroup,
  FormControlLabel,
  Checkbox,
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
}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {editingRole ? "Chỉnh sửa Role" : "Tạo Role mới"}
      </DialogTitle>
      <DialogContent>
        <TextField
          label="Tên Role"
          fullWidth
          margin="normal"
          value={roleName}
          onChange={(e) => setRoleName(e.target.value)}
        />

        <Typography variant="subtitle1" mt={2}>
          Chọn quyền cho từng resource
        </Typography>
        {resources.map((r) => (
          <Box key={r} mb={1} borderBottom="1px solid #eee" pb={1}>
            <Typography variant="body2">{r}</Typography>
            <FormGroup row>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permissions[r]?.create}
                    onChange={() => handleCheckboxChange(r, "create")}
                  />
                }
                label="Create"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permissions[r]?.read}
                    onChange={() => handleCheckboxChange(r, "read")}
                  />
                }
                label="Read"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permissions[r]?.update}
                    onChange={() => handleCheckboxChange(r, "update")}
                  />
                }
                label="Update"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={permissions[r]?.delete}
                    onChange={() => handleCheckboxChange(r, "delete")}
                  />
                }
                label="Delete"
              />
            </FormGroup>
          </Box>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Hủy</Button>
        <Button variant="contained" onClick={handleSaveRole}>
          Lưu
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RoleAddModal;
