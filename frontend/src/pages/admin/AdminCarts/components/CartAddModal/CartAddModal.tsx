import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  IconButton,
  CircularProgress,
  Typography,
  Box,
  Autocomplete,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import type { Cart } from "../../../../../types/Cart";
import type { Book } from "../../../../../types/Book";
import type { CartItem } from "../../../../../types/CartItem";
import { cartService } from "../../../../../services/cartService";
import { bookService } from "../../../../../services/bookService";
import type { Account } from "../../../../../types/Account";
import { accountService } from "../../../../../services/accountService";
import { useAuth } from "../../../../../hooks/useAuth";
import { usePermissions } from "../../../../../hooks/usePermissions";
import { cartItemService } from "../../../../../services/cartItemService";
import { useNotification } from "../../../../../components/common/NotificationModal/NotificationProvider";
import { useCart } from "../../../../../contexts/CartContext";
import useDebounce from "../../../../../hooks/useDebounce";

interface CartAddModalProps {
  open: boolean;
  onClose: () => void;
  editData?: Cart | null;
  onSuccess?: () => void;
}

const CartAddModal: React.FC<CartAddModalProps> = ({
  open,
  onClose,
  editData,
  onSuccess,
}) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<{
    accountId: string;
    totalAmount: number;
    items: CartItem[];
  }>({
    accountId: "",
    totalAmount: 0,
    items: [],
  });

  const [users, setUsers] = useState<Account[]>([]);
  const { user: currentUser } = useAuth();
  const { can } = usePermissions(currentUser ?? undefined);
  const [removedItemIds, setRemovedItemIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<any>({});
  const { refreshCart } = useCart();

  const [bookSearch, setBookSearch] = useState("");
  const debouncedBookSearch = useDebounce(bookSearch, 400);
  const [_loadingBooks, setLoadingBooks] = useState(false);

  const notification = useNotification();

  const validate = () => {
    const errs: any = {};

    // ----- Bắt buộc -----
    if (!formData.accountId?.trim())
      errs.accountId = "Vui lòng chọn khách hàng";

    // ----- ITEMS -----
    formData.items?.forEach((d, index) => {
      // bookId bắt buộc
      if (!d.bookId) errs[`items.${index}.bookId`] = "Vui lòng chọn sản phẩm";

      // quantity: bắt buộc, số nguyên, >=1
      if (d.quantity == null || d.quantity <= 0)
        errs[`items.${index}.quantity`] = "Số lượng phải lớn hơn 0";
      else if (!Number.isInteger(d.quantity))
        errs[`items.${index}.quantity`] = "Số lượng phải là số nguyên";

      // price: không âm
      if (d.price == null || d.price < 0)
        errs[`items.${index}.price`] = "Giá không được âm";
    });

    return errs;
  };

  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const userRes = await accountService.get(0, 20, { status: "ACTIVE" });

        setUsers(userRes?.data || []);
      } catch (err: any) {
        console.error("Lỗi khi tải dữ liệu:", err);

        notification.showModal(
          "error",
          "Lỗi!",
          err?.message || "Không tải được dữ liệu người dùng."
        );
      }
    };

    fetchData();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const fetchBooks = async () => {
      setLoadingBooks(true);
      try {
        // Gọi API tìm kiếm sách theo debouncedBookSearch
        const res = await bookService.get(0, 20, {
          search: debouncedBookSearch,
        });
        setBooks(res?.data || []);
      } catch (error) {
        console.error("Lỗi tìm sách:", error);
      } finally {
        setLoadingBooks(false);
      }
    };

    fetchBooks();
  }, [debouncedBookSearch, open]);

  // Sau khi users đã load, mới nạp dữ liệu editData
  useEffect(() => {
    if (!editData) {
      setFormData({
        accountId: "",
        totalAmount: 0,
        items: [],
      });
      return;
    }

    if (users.length === 0) return; // Chờ users load xong

    if (editData) {
      setFormData({
        // Xử lý accountId: Dùng Type Narrowing
        accountId:
          typeof editData.accountId === "object" && editData.accountId !== null
            ? (editData.accountId as Account)._id
            : editData.accountId || "",

        totalAmount: editData.totalAmount || 0,

        // Xử lý items: Vì editData là kiểu Cart, nó sẽ tự biết items là mảng CartItem
        items:
          (editData as any).items?.map((d: any) => {
            // 'd' ở đây tự động được hiểu là CartItem

            // Xử lý bookId: Tách logic check ra cho rõ ràng
            let finalBookId = "";

            if (typeof d.bookId === "object" && d.bookId !== null) {
              // Nếu là object Book thì lấy _id
              // (d.bookId as Book) giúp TS hiểu đây chắc chắn là Book
              finalBookId = (d.bookId as Book)._id || "";
            } else {
              // Nếu là string thì dùng luôn
              finalBookId = d.bookId as string;
            }

            return {
              _id: d._id,
              cartId: d.cartId,
              bookId: finalBookId,
              quantity: d.quantity,
              price: d.price,
              book: d.book, // Cái này giữ nguyên nếu cần hiển thị thông tin sách
            };
          }) || [],
      });
    }
  }, [editData, users]);

  const handleRemoveItem = (item: CartItem) => {
    if (item._id && !item._id.startsWith("new-")) {
      setRemovedItemIds((prev) => [...prev, item._id!]);
    }

    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((d) => d._id !== item._id),
    }));
  };

  // ---- ITEMS ----
  const handleItemChange = (
    index: number,
    field: keyof CartItem,
    value: any
  ) => {
    setFormData((prev) => {
      const items = prev.items ? [...prev.items] : [];
      items[index] = { ...items[index], [field]: value };
      // tự cập nhật giá nếu đổi book
      if (field === "bookId") {
        const selectedBook = books.find((b) => b._id === value);
        if (selectedBook) items[index].price = selectedBook.price;
      }
      return { ...prev, items: items };
    });
  };

  const handleAddItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...(prev.items || []),
        {
          _id: `new-${Date.now()}`,
          cartId: "",
          bookId: "",
          book: {} as Book,
          quantity: 1,
          price: 0,
          createdAt: undefined,
          updatedAt: undefined,
        },
      ],
    }));
  };

  const totalAmount =
    formData.items?.reduce(
      (sum, d) => sum + (d.price || 0) * (d.quantity || 0),
      0
    ) || 0;

  const handleSubmit = async () => {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      let cartId = editData?._id;

      // ---- Tính tổng tiền từ items ----
      const totalAmountToSend =
        formData.items?.reduce(
          (sum, d) => sum + (d.price || 0) * (d.quantity || 0),
          0
        ) || 0;

      // Tạo / cập nhật CART trước
      const cartPayload = {
        accountId: formData.accountId,
        totalAmount: totalAmountToSend, // dùng biến này
      };

      if (cartId) {
        await cartService.update(cartId, cartPayload);
      } else {
        const created = await cartService.create(cartPayload);
        cartId = created.data._id;
      }

      // Xử lý CART ITEM (tạo mới + update)
      for (const d of formData.items) {
        if (!d._id || d._id.startsWith("new-")) {
          await cartItemService.create({
            cartId,
            bookId: d.bookId,
            quantity: d.quantity,
            price: d.price,
          });
        } else {
          await cartItemService.update(d._id, {
            bookId: d.bookId,
            quantity: d.quantity,
            price: d.price,
          });
        }
      }

      // Xóa những cái đã bị remove
      for (const id of removedItemIds) {
        await cartItemService.delete(id);
      }

      notification.showModal(
        "success",
        "Thành công!",
        cartId ? "Cập nhật giỏ hàng thành công." : "Tạo giỏ hàng thành công."
      );

      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error("Submit error:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không thể lưu giỏ hàng. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
      refreshCart();
    }
  };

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
        {editData ? "Chỉnh sửa giỏ hàng" : "Thêm giỏ hàng"}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid size={12}>
            <Autocomplete
              disabled={!!editData}
              options={users}
              getOptionLabel={(option) =>
                `${option.username} (${option.firstName} ${option.lastName})`
              }
              value={users.find((u) => u._id === formData.accountId) || null}
              onChange={(_, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  accountId: newValue?._id || "",
                }));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Khách hàng"
                  fullWidth
                  error={!!errors.accountId}
                  helperText={errors.accountId}
                />
              )}
              isOptionEqualToValue={(option, value) => option._id === value._id}
            />
          </Grid>

          {/* ---- ITEMS ---- */}
          <Grid size={12}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Typography variant="subtitle1">Chi tiết giỏ hàng</Typography>
              <Button
                size="small"
                onClick={handleAddItem}
                disabled={!can("carts", "create")}
              >
                + Thêm sản phẩm
              </Button>
            </Box>

            {formData.items?.map((item, index) => (
              <Grid
                container
                spacing={1}
                key={
                  item._id ||
                  (typeof item.bookId === "object"
                    ? (item.bookId as any)?._id
                    : item.bookId) ||
                  index
                }
                sx={{
                  mt: 1,
                  mb: 1,
                  border: "1px solid #ccc",
                  borderRadius: 1,
                  p: 1,
                }}
              >
                <Grid size={5}>
                  <Autocomplete
                    options={books}
                    getOptionLabel={(option) => option.title}
                    // Logic hiển thị của bạn (Giữ nguyên)
                    value={books.find((b) => b._id === item.bookId) || null}
                    onChange={(_, newValue) => {
                      handleItemChange(index, "bookId", newValue?._id || "");
                    }}
                    // 1. Tắt bộ lọc mặc định của MUI (để server tự lọc)
                    filterOptions={(x) => x}
                    // 2. Bắt sự kiện khi người dùng gõ chữ
                    onInputChange={(_, newInputValue, reason) => {
                      // Chỉ set từ khóa tìm kiếm khi người dùng nhập liệu (tránh trường hợp click chọn nó cũng kích hoạt search lại)
                      if (reason === "input") {
                        setBookSearch(newInputValue);
                      }
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Sản phẩm"
                        fullWidth
                        error={!!errors[`items.${index}.bookId`]}
                        helperText={errors[`items.${index}.bookId`]}
                        placeholder="== Chọn sản phẩm =="
                      />
                    )}
                    isOptionEqualToValue={(option, value) =>
                      option._id === value._id
                    }
                  />{" "}
                </Grid>
                <Grid size={2}>
                  <TextField
                    label="Số lượng"
                    type="number"
                    fullWidth
                    value={item.quantity}
                    error={!!errors[`items.${index}.quantity`]}
                    helperText={errors[`items.${index}.quantity`]}
                    onChange={(e) =>
                      handleItemChange(
                        index,
                        "quantity",
                        Number(e.target.value)
                      )
                    }
                  />
                </Grid>
                <Grid size={3}>
                  <TextField
                    label="Giá (VNĐ)"
                    type="number"
                    fullWidth
                    value={item.price}
                    onChange={(e) =>
                      handleItemChange(index, "price", Number(e.target.value))
                    }
                  />
                </Grid>
                <Grid size={1} display="flex" alignItems="center">
                  <Typography>
                    {(item.quantity || 0) * (item.price || 0)} VNĐ
                  </Typography>
                </Grid>
                <Grid size={1} display="flex" alignItems="center">
                  <IconButton
                    color="error"
                    onClick={() => handleRemoveItem(item)}
                  >
                    <Delete />
                  </IconButton>
                </Grid>
              </Grid>
            ))}

            <Typography variant="subtitle2" sx={{ mt: 1 }}>
              Tổng tiền: {totalAmount} VNĐ
            </Typography>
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
          {loading ? <CircularProgress size={24} /> : "Lưu"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CartAddModal;
