import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  CircularProgress,
  Snackbar,
  Alert,
  Grid,
  Autocomplete,
} from "@mui/material";
import type { BookType } from "../../../../../types/BookType";
import { bookTypeService } from "../../../../../services/bookTypeService";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  editData?: BookType | null;
}

const BookTypeAddModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
  editData,
}) => {
  const [formData, setFormData] = useState<Partial<BookType>>({
    name: "",
    parent: null,
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error";
  }>({ open: false, message: "", severity: "success" });
  const [errors, setErrors] = useState<any>({});
  const [parentOptions, setParentOptions] = useState<BookType[]>([]); // thay thế cho bookTypes + filter
  const [parentLoading, setParentLoading] = useState(false); // loading khi tìm
  const [searchValue, setSearchValue] = useState(""); // giá trị người dùng đang gõ
  const [debouncedSearch, setDebouncedSearch] = useState(""); // giá trị đã debounce

  const validate = () => {
    const newErrors: any = {};

    if (!formData.name || formData.name.trim() === "") {
      newErrors.name = "Tên thể loại là bắt buộc";
    }

    return newErrors;
  };

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchValue);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchValue]);

  // Gọi API khi debouncedSearch thay đổi hoặc modal mở
  useEffect(() => {
    const fetchParents = async () => {
      setParentLoading(true);
      try {
        const res = await bookTypeService.get(0, 100, {
          search: debouncedSearch || undefined,
        });
        // Loại bỏ chính nó khi đang edit
        const filtered = editData
          ? res.data.filter((t: BookType) => t._id !== editData._id)
          : res.data;
        setParentOptions(filtered);
      } catch (err) {
        console.error("Lỗi tải thể loại cha:", err);
        setParentOptions([]);
      } finally {
        setParentLoading(false);
      }
    };

    if (open) {
      fetchParents();
    }
  }, [debouncedSearch, open, editData]);

  useEffect(() => {
    if (editData) {
      // Lấy _id của parent một cách an toàn với TS
      const parentId =
        editData.parent &&
        typeof editData.parent === "object" &&
        "name" in editData.parent
          ? (editData.parent as BookType)._id ?? null
          : typeof editData.parent === "string"
          ? editData.parent
          : null;

      setFormData({
        name: editData.name,
        parent: parentId,
      });

      // Nếu parent là object đầy đủ (có name) → đưa vào options để hiện tên khi edit
      if (
        editData.parent &&
        typeof editData.parent === "object" &&
        "name" in editData.parent
      ) {
        const parentObj = editData.parent as BookType;
        setParentOptions((prev) => {
          // Tránh trùng
          if (prev.some((p) => p._id === parentObj._id)) return prev;
          return [...prev, parentObj];
        });
      }
    } else {
      // Thêm mới
      setFormData({ name: "", parent: null });
      setParentOptions([]);
      setSearchValue("");
    }
  }, [editData, open]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const payload: Partial<BookType> = {
        name: formData.name,
        parent: formData.parent || null,
      };
      let res;
      if (editData) res = await bookTypeService.update(editData._id!, payload);
      else res = await bookTypeService.create(payload);

      if (res.success) {
        setSnackbar({
          open: true,
          message: editData ? "Cập nhật thành công" : "Thêm thành công",
          severity: "success",
        });
        onSuccess?.();
        onClose();
      } else {
        setSnackbar({
          open: true,
          message: res.message || "Có lỗi xảy ra",
          severity: "error",
        });
      }
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err.message || "Lỗi khi lưu thể loại",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>
          {editData ? "Chỉnh sửa thể loại" : "Thêm thể loại"}
        </DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={12}>
              <TextField
                label="Tên thể loại"
                name="name"
                fullWidth
                required
                value={formData.name}
                onChange={handleChange}
                error={!!errors.name}
                helperText={errors.name}
              />
            </Grid>

            <Grid size={12}>
              <Autocomplete
                loading={parentLoading}
                options={parentOptions}
                getOptionLabel={(option) => option.name || ""}
                value={
                  parentOptions.find((t) => t._id === formData.parent) || null
                }
                onChange={(_, newValue) =>
                  setFormData((prev) => ({
                    ...prev,
                    parent: newValue?._id || null,
                  }))
                }
                onInputChange={(_, newInputValue) => {
                  setSearchValue(newInputValue);
                }}
                isOptionEqualToValue={(option, value) =>
                  option._id === value?._id
                }
                noOptionsText={parentLoading ? "Đang tải..." : "Không tìm thấy"}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Thể loại cha (tùy chọn)"
                    placeholder="Gõ để tìm kiếm..."
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {parentLoading && (
                            <CircularProgress color="inherit" size={20} />
                          )}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Hủy</Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={24} />
            ) : editData ? (
              "Lưu thay đổi"
            ) : (
              "Thêm mới"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default BookTypeAddModal;
