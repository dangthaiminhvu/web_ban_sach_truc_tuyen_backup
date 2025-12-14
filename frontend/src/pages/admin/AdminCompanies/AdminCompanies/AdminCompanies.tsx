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

import type { Company } from "../../../../types/Company";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import CompanyAddModal from "../components/CompanyAddModal/CompanyAddModal";
import { companyService } from "../../../../services/companyService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminCompanies: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  // Data + pagination
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [taxCodeFilter, setTaxCodeFilter] = useState("");
  const [storeAddressFilter, setStoreAddressFilter] = useState("");
  const [mainPhoneFilter, setMainPhoneFilter] = useState("");
  const [mainEmailFilter, setMainEmailFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "INACTIVE" | "">(
    ""
  );

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedTaxCode = useDebounce(taxCodeFilter, 400);
  const debouncedAddress = useDebounce(storeAddressFilter, 400);
  const debouncedPhone = useDebounce(mainPhoneFilter, 400);
  const debouncedEmail = useDebounce(mainEmailFilter, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Company | null>(null);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedName,
    debouncedTaxCode,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    statusFilter,
    pageSize,
  ]);

  // Fetch companies với phân trang + filter
  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await companyService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        taxCode: debouncedTaxCode || undefined,
        storeAddress: debouncedAddress || undefined,
        mainPhone: debouncedPhone || undefined,
        mainEmail: debouncedEmail || undefined,
        status: statusFilter || undefined,
      });

      if (res.success) {
        setCompanies(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err: any) {
      console.error("Lỗi tải công ty:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách công ty."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedName,
    debouncedTaxCode,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    statusFilter,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Company) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length || !window.confirm("Xóa các công ty đã chọn?"))
      return;
    try {
      for (const id of selectedIds) await companyService.delete(id);

      const deletedCount = selectedIds.length;

      setCompanies((prev) => prev.filter((c) => !selectedIds.includes(c._id)));
      setSelectedIds([]);
      fetchCompanies(); // reload lại phân trang

      notification.showModal(
        "success",
        "Thành công!",
        `Đã xóa thành công ${deletedCount} công ty.`
      );
    } catch (err: any) {
      console.error("Lỗi xóa công ty:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Xóa thất bại. Vui lòng thử lại."
      );
    }
  };

  // Active filters chips
  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];

    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter) filters.push({ key: "name", label: `Tên: ${nameFilter}` });
    if (taxCodeFilter)
      filters.push({ key: "taxCode", label: `Mã số thuế: ${taxCodeFilter}` });
    if (storeAddressFilter)
      filters.push({
        key: "storeAddress",
        label: `Địa chỉ: ${storeAddressFilter}`,
      });
    if (mainPhoneFilter)
      filters.push({ key: "mainPhone", label: `ĐT: ${mainPhoneFilter}` });
    if (mainEmailFilter)
      filters.push({ key: "mainEmail", label: `Email: ${mainEmailFilter}` });
    if (statusFilter) {
      filters.push({
        key: "status",
        label: statusFilter === "ACTIVE" ? "HOẠT ĐỘNG" : "NGỪNG HOẠT ĐỘNG",
      });
    }

    return filters;
  }, [
    searchValue,
    nameFilter,
    taxCodeFilter,
    storeAddressFilter,
    mainPhoneFilter,
    mainEmailFilter,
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
      case "taxCode":
        setTaxCodeFilter("");
        break;
      case "storeAddress":
        setStoreAddressFilter("");
        break;
      case "mainPhone":
        setMainPhoneFilter("");
        break;
      case "mainEmail":
        setMainEmailFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
    }
    fetchCompanies();
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
    setTaxCodeFilter("");
    setStoreAddressFilter("");
    setMainPhoneFilter("");
    setMainEmailFilter("");
    setStatusFilter("");
    setPage(0);
    fetchCompanies();
  };

  const columns: ColumnDef[] = useMemo(() => {
    const cols: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      { id: "name", label: "Tên công ty", flex: 1 },
      { id: "taxCode", label: "Mã số thuế", flex: 1 },
      { id: "storeAddress", label: "Địa chỉ", flex: 1.5 },
      { id: "mainPhone", label: "Số điện thoại", flex: 1 },
      { id: "mainEmail", label: "Email", flex: 1 },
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

    if (can("companies", "update")) {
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
          Danh sách công ty
        </Typography>
        <Box display="flex" gap={2}>
          {can("companies", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm công ty
            </Button>
          )}
          {can("companies", "delete") && (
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
          {can("companies", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/companies/trash")}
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

      {/* Active Filters */}
      {activeFilters.length > 0 ? (
        <Box display="flex" gap={1} mb={2} flexWrap="wrap" alignItems="center">
          <Filter fontSize="small" />
          {activeFilters.map((f, i) => (
            <Chip
              key={`${f.key}-${i}`}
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
          rows={companies}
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

      {/* Filter Drawer */}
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
              Bộ lọc công ty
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
            label="Tên công ty"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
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
          <TextField
            label="Địa chỉ"
            value={storeAddressFilter}
            onChange={(e) => setStoreAddressFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Số điện thoại"
            value={mainPhoneFilter}
            onChange={(e) => setMainPhoneFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Email"
            value={mainEmailFilter}
            onChange={(e) => setMainEmailFilter(e.target.value)}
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
            sx={{ mb: 2 }}
          />

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                setPage(0);
                fetchCompanies(); // QUAN TRỌNG: reload dữ liệu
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

      {/* Modal */}
      <CompanyAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchCompanies();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminCompanies;
