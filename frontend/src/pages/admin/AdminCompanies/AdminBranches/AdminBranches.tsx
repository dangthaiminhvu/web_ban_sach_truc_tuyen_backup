import React, { useEffect, useMemo, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Drawer,
  TextField,
  Typography,
} from "@mui/material";
import { Filter, Plus, Trash2, X } from "lucide-react";
import type { Branch } from "../../../../types/Branch";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import BranchAddModal from "../components/BranchAddModal/BranchAddModal";
import { branchService } from "../../../../services/branchService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminBranches: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  // Data + pagination
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [companyNameFilter, setCompanyNameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "INACTIVE" | "">(
    ""
  );

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedPhone = useDebounce(phoneFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedCompanyName = useDebounce(companyNameFilter, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Branch | null>(null);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedName,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    debouncedCompanyName,
    statusFilter,
    pageSize,
  ]);

  // Fetch dữ liệu
  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await branchService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        address: debouncedAddress || undefined,
        phone: debouncedPhone || undefined,
        email: debouncedEmail || undefined,
        companyName: debouncedCompanyName || undefined,
        status: statusFilter || undefined,
      });

      if (res.success) {
        setBranches(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải chi nhánh:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách chi nhánh."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedName,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    debouncedCompanyName,
    statusFilter,
  ]);

  // Modal
  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Branch) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm("Xóa các chi nhánh đã chọn?")) return;

    try {
      await Promise.all(selectedIds.map((id) => branchService.delete(id)));

      const deletedCount = selectedIds.length;
      setSelectedIds([]);
      fetchBranches();

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} chi nhánh.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa chi nhánh:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  // Active filters chips
  const activeFilters = useMemo(() => {
    const list: { key: string; label: string }[] = [];

    if (searchValue) list.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter) list.push({ key: "name", label: `Tên: ${nameFilter}` });
    if (addressFilter)
      list.push({ key: "address", label: `Địa chỉ: ${addressFilter}` });
    if (phoneFilter) list.push({ key: "phone", label: `ĐT: ${phoneFilter}` });
    if (emailFilter)
      list.push({ key: "email", label: `Email: ${emailFilter}` });
    if (companyNameFilter)
      list.push({ key: "companyName", label: `Công ty: ${companyNameFilter}` });
    if (statusFilter) {
      list.push({
        key: "status",
        label: statusFilter === "ACTIVE" ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG",
      });
    }

    return list;
  }, [
    searchValue,
    nameFilter,
    addressFilter,
    phoneFilter,
    emailFilter,
    companyNameFilter,
    statusFilter,
  ]);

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
      case "companyName":
        setCompanyNameFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
    }
    fetchBranches();
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
    setAddressFilter("");
    setPhoneFilter("");
    setEmailFilter("");
    setCompanyNameFilter("");
    setStatusFilter("");
    setPage(0);
    fetchBranches();
  };

  // Cột bảng
  const columns: ColumnDef[] = useMemo(() => {
    const cols: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      {
        id: "company",
        label: "Công ty",
        flex: 1,
        renderCell: (p) => p.row.company?.name,
      },
      { id: "name", label: "Tên chi nhánh", flex: 1.3 },
      { id: "address", label: "Địa chỉ", flex: 1.5 },
      { id: "phone", label: "Số điện thoại", flex: 1 },
      { id: "email", label: "Email", flex: 1 },
      {
        id: "status",
        label: "Trạng thái",
        renderCell: (p) => (
          <Chip
            label={p.row.status === "ACTIVE" ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"}
            color={p.row.status === "ACTIVE" ? "success" : "default"}
            size="small"
            sx={{ minWidth: 110 }}
          />
        ),
      },
    ];

    if (can("branches", "update")) {
      cols.push({
        id: "actions",
        label: "Sửa",
        renderCell: (p) => (
          <Pencil
            onClick={() => handleEdit(p.row)}
            style={{ cursor: "pointer", color: theme.palette.primary.main }}
          />
        ),
      });
    }

    return cols;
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
          Danh sách chi nhánh
        </Typography>
        <Box display="flex" gap={2}>
          {can("branches", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm chi nhánh
            </Button>
          )}
          {can("branches", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={!selectedIds.length}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Xóa đã chọn
            </Button>
          )}
          {can("branches", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/branches/trash")}
              startIcon={<Trash2 size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thùng rác
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<Filter />}
            onClick={() => setFilterDrawerOpen(true)}
          >
            Lọc
          </Button>
        </Box>
      </Box>

      {/* Chips filter */}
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

      {/* Bảng */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          rows={branches}
          columns={columns}
          getRowId={(r) => r._id}
          isLoading={loading}
          onSelectionChange={setSelectedIds}
          page={page}
          pageSize={pageSize}
          totalCount={totalCount}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* Drawer lọc */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 400, p: 3 }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={3}
          >
            <Typography variant="h6" fontWeight="bold">
              Bộ lọc chi nhánh
            </Typography>
            <Button onClick={() => setFilterDrawerOpen(false)}>
              <X />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm chung"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tên chi nhánh"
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
            label="Số điện thoại"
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
            label="Tên công ty"
            value={companyNameFilter}
            onChange={(e) => setCompanyNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={["ACTIVE", "INACTIVE"] as const}
            getOptionLabel={(o) =>
              o === "ACTIVE" ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG"
            }
            value={statusFilter || null}
            onChange={(_, v) => setStatusFilter(v || "")}
            renderInput={(p) => <TextField {...p} label="Trạng thái" />}
            sx={{ mb: 3 }}
          />

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                setPage(0);
                fetchBranches();
                setFilterDrawerOpen(false);
              }}
            >
              Áp dụng
            </Button>
            <Button variant="outlined" fullWidth onClick={handleResetFilters}>
              Reset
            </Button>
          </Box>
        </Box>
      </Drawer>

      <BranchAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchBranches();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminBranches;
