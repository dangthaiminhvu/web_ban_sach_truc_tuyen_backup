import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";

import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import type { Publisher } from "../../../../types/Publisher";
import { publisherService } from "../../../../services/publisherService";
import PublisherAddModal from "../components/PublisherAddModal/PublisherAddModal";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Filter, Pencil, Plus, Trash2, X } from "lucide-react";
import theme from "../../../../themes/theme";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminPublishers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // 1. State nhập liệu
  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [taxCodeFilter, setTaxCodeFilter] = useState("");

  // 2. Biến Debounced (Tự động cập nhật sau 400ms)
  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedPhone = useDebounce(phoneFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedTaxCode = useDebounce(taxCodeFilter, 400);

  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Publisher | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  const fetchPublishers = async () => {
    setLoading(true);
    try {
      const res = await publisherService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        address: debouncedAddress || undefined,
        phone: debouncedPhone || undefined,
        email: debouncedEmail || undefined,
        taxCode: debouncedTaxCode || undefined,
      });
      if (res.success) {
        setPublishers(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải nhà xuất bản:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách nhà xuất bản."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedName,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    debouncedTaxCode,
    pageSize,
  ]);

  // Gọi API
  useEffect(() => {
    fetchPublishers();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedName,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    debouncedTaxCode,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Publisher) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm("Bạn có chắc muốn xóa các đơn hàng đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => publisherService.delete(id)));

      const deletedCount = selectedIds.length;
      setPublishers((prev) => prev.filter((o) => !selectedIds.includes(o._id)));
      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} nhà xuất bản.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa nhà xuất bản:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "name":
        setNameFilter("");
        break;
      case "address":
        setAddressFilter("");
        break;
      case "phone":
        setPhoneFilter("");
        break;
      case "email":
        setEmailFilter("");
        break;
      case "taxCode":
        setTaxCodeFilter("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
    setAddressFilter("");
    setPhoneFilter("");
    setEmailFilter("");
    setTaxCodeFilter("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter) filters.push({ key: "name", label: `Tên: ${nameFilter}` });
    if (addressFilter)
      filters.push({ key: "address", label: `Địa chỉ: ${addressFilter}` });
    if (phoneFilter)
      filters.push({ key: "phone", label: `ĐT: ${phoneFilter}` });
    if (emailFilter)
      filters.push({ key: "email", label: `Email: ${emailFilter}` });
    if (taxCodeFilter)
      filters.push({ key: "taxCode", label: `MST: ${taxCodeFilter}` });
    return filters;
  }, [
    searchValue,
    nameFilter,
    addressFilter,
    phoneFilter,
    emailFilter,
    taxCodeFilter,
  ]);

  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) => {
          return (
            params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1
          );
        },
      },
      { id: "name", label: "Tên nhà xuất bản", flex: 1 },
      { id: "address", label: "Địa chỉ", flex: 1 },
      { id: "phone", label: "Điện thoại", flex: 1 },
      { id: "email", label: "Email", flex: 1 },
      { id: "taxCode", label: "MST", flex: 1 },
    ];

    if (can("publishers", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params) => (
          <Pencil
            onClick={() => handleEdit(params.row)}
            style={{
              cursor: "pointer",
              marginRight: 8,
              color: theme.palette.primary.main,
            }}
          />
        ),
      });
    }

    return baseColumns;
  }, [can]);

  return (
    <Box>
      {/* Header */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách nhà xuất bản
        </Typography>
        <Box display="flex" gap={2}>
          {can("publishers", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm nhà xuất bản
            </Button>
          )}
          {can("publishers", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Xóa đã chọn
            </Button>
          )}
          {can("publishers", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/publishers/trash")}
              startIcon={<Trash2 size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thùng rác
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Filter size={20} />}
            onClick={() => setFilterDrawerOpen(true)}
          >
            Lọc
          </Button>
        </Box>
      </Box>

      {/* Active Filters */}
      {activeFilters.length > 0 ? (
        <Box display="flex" gap={1} mb={2} flexWrap="wrap" alignItems="center">
          <Filter fontSize="small" />
          {activeFilters.map((f) => (
            <Chip
              key={f.key}
              label={f.label}
              onDelete={() => handleRemoveFilter(f.key)}
              size="small"
              color="primary"
              variant="outlined"
            />
          ))}
          <Button size="small" color="error" onClick={handleResetFilters}>
            Xóa tất cả
          </Button>
        </Box>
      ) : (
        <Box mb={2} display="flex" alignItems="center" gap={1}>
          <Filter fontSize="small" />
          <Chip label="Chưa lọc" size="small" />
        </Box>
      )}

      {/* Table */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          rows={publishers}
          columns={columns}
          getRowId={(row) => row._id}
          isLoading={loading}
          onSelectionChange={setSelectedIds}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 380, p: 3 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X size={20} />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm theo tất cả"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tên nhà xuất bản"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Địa chỉ"
            value={addressFilter}
            onChange={(e) => setAddressFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Điện thoại"
            value={phoneFilter}
            onChange={(e) => setPhoneFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Email"
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Mã số thuế"
            value={taxCodeFilter}
            onChange={(e) => setTaxCodeFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => setFilterDrawerOpen(false)}
            >
              Áp dụng
            </Button>
            <Button variant="outlined" fullWidth onClick={handleResetFilters}>
              Reset
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* Modal */}
      <PublisherAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchPublishers();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminPublishers;
