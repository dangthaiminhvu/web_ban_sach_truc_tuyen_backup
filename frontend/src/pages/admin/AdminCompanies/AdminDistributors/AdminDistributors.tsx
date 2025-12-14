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

import type { Distributor } from "../../../../types/Distributor";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../../components/common/CustomDataGrid/CustomDataGrid";
import DistributorAddModal from "../components/DistributorAddModal/DistributorAddModal";
import { distributorService } from "../../../../services/distributorService";
import { usePermissions } from "../../../../hooks/usePermissions";
import { Pencil } from "lucide-react";
import theme from "../../../../themes/theme";
import { companyService } from "../../../../services/companyService";
import { useNotification } from "../../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

const AdminDistributors: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  // Data + pagination
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filters
  const [searchValue, setSearchValue] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [contactPersonFilter, setContactPersonFilter] = useState("");
  const [companyNameFilter, setCompanyNameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ACTIVE" | "INACTIVE" | "">(
    ""
  );

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedName = useDebounce(nameFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedPhone = useDebounce(phoneFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedContactPerson = useDebounce(contactPersonFilter, 400);
  const debouncedCompanyName = useDebounce(companyNameFilter, 400);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [editData, setEditData] = useState<Distributor | null>(null);
  const [companyNames, setCompanyNames] = useState<Record<string, string>>({});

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
    debouncedContactPerson,
    debouncedCompanyName,
    statusFilter,
    pageSize,
  ]);

  // Fetch distributors với phân trang + filter
  // Trong fetchDistributors, sau khi nhận data rồi tự fetch tên công ty
  const fetchDistributors = async () => {
    setLoading(true);
    try {
      const res = await distributorService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        name: debouncedName || undefined,
        address: debouncedAddress || undefined,
        phone: debouncedPhone || undefined,
        email: debouncedEmail || undefined,
        contactPerson: debouncedContactPerson || undefined,
        companyName: debouncedCompanyName || undefined,
        status: statusFilter || undefined,
      });

      if (res.success) {
        setDistributors(res.data);
        setTotalCount(res.totalCount);

        // TỰ ĐỘNG FETCH TÊN CÔNG TY CHO TẤT CẢ DISTRIBUTOR
        const companyIdSet = new Set<string>();
        res.data.forEach((d) => {
          if (d.companyId && typeof d.companyId === "string") {
            companyIdSet.add(d.companyId);
          }
        });

        const nameMap: Record<string, string> = { ...companyNames };

        // Fetch từng cái chưa có tên
        for (const id of companyIdSet) {
          if (!nameMap[id]) {
            try {
              const companyRes = await companyService.getById(id);
              if (companyRes.success && companyRes.data?.name) {
                nameMap[id] = companyRes.data.name;
              }
            } catch (err) {
              console.warn("Không lấy được tên công ty:", id);
              nameMap[id] = "Không xác định";
            }
          }
        }

        setCompanyNames(nameMap); // Cập nhật map
      }
    } catch (err: any) {
      console.error("Lỗi tải nhà phân phối:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không tải được danh sách nhà phân phối."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDistributors();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedName,
    debouncedAddress,
    debouncedPhone,
    debouncedEmail,
    debouncedContactPerson,
    debouncedCompanyName,
    statusFilter,
  ]);

  const handleAdd = () => {
    setEditData(null);
    setOpenModal(true);
  };

  const handleEdit = (row: Distributor) => {
    setEditData(row);
    setOpenModal(true);
  };

  const handleDeleteSelected = async () => {
    if (
      !selectedIds.length ||
      !window.confirm("Xóa các nhà phân phối đã chọn?")
    )
      return;
    try {
      for (const id of selectedIds) await distributorService.delete(id);
      setDistributors((prev) =>
        prev.filter((d) => !selectedIds.includes(d._id))
      );
      setSelectedIds([]);
      fetchDistributors();
    } catch (err: any) {
      console.error("Lỗi xóa nhà phân phối:", err);

      notification.showModal(
        "error",
        "Lỗi!",
        err?.message || "Không xóa được các nhà phân phối đã chọn."
      );
    }
  };

  // Active filters chips
  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];

    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (nameFilter)
      filters.push({ key: "name", label: `Tên NPP: ${nameFilter}` });
    if (addressFilter)
      filters.push({ key: "address", label: `Địa chỉ: ${addressFilter}` });
    if (phoneFilter)
      filters.push({ key: "phone", label: `ĐT: ${phoneFilter}` });
    if (emailFilter)
      filters.push({ key: "email", label: `Email: ${emailFilter}` });
    if (contactPersonFilter)
      filters.push({
        key: "contactPerson",
        label: `Liên hệ: ${contactPersonFilter}`,
      });
    if (companyNameFilter)
      filters.push({
        key: "companyName",
        label: `Công ty: ${companyNameFilter}`,
      });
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
    addressFilter,
    phoneFilter,
    emailFilter,
    contactPersonFilter,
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
      case "contactPerson":
        setContactPersonFilter("");
        break;
      case "companyName":
        setCompanyNameFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
    }
    fetchDistributors();
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setNameFilter("");
    setAddressFilter("");
    setPhoneFilter("");
    setEmailFilter("");
    setContactPersonFilter("");
    setCompanyNameFilter("");
    setStatusFilter("");
    setPage(0);
    fetchDistributors();
  };

  const columns: ColumnDef[] = useMemo(() => {
    const cols: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        renderCell: (p) =>
          p.api.getRowIndexRelativeToVisibleRows(p.row._id) + 1,
      },
      { id: "name", label: "Tên nhà phân phối", flex: 1.2 },
      {
        id: "company",
        label: "Công ty",
        flex: 1,
        renderCell: (p) => p.row.company?.name,
      },
      { id: "address", label: "Địa chỉ", flex: 1.5 },
      { id: "contactPerson", label: "Người liên hệ", flex: 1 },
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

    if (can("distributors", "update")) {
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
          Danh sách nhà phân phối
        </Typography>
        <Box display="flex" gap={2}>
          {can("distributors", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm nhà phân phối
            </Button>
          )}
          {can("distributors", "delete") && (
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
          {can("distributors", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/distributors/trash")}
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
          rows={distributors}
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
              Bộ lọc nhà phân phối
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
            label="Tên nhà phân phối"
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
            label="Người liên hệ"
            value={contactPersonFilter}
            onChange={(e) => setContactPersonFilter(e.target.value)}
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
            sx={{ mb: 2 }}
          />

          <Box display="flex" gap={1} mt={4}>
            <Button
              variant="contained"
              fullWidth
              onClick={() => {
                setPage(0);
                fetchDistributors();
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
      <DistributorAddModal
        open={openModal}
        onClose={() => setOpenModal(false)}
        editData={editData}
        onSuccess={() => {
          fetchDistributors();
          setOpenModal(false);
        }}
      />
    </Box>
  );
};

export default AdminDistributors;
