import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Typography,
  Chip,
  Avatar,
  Autocomplete,
  TextField,
  Drawer,
  Divider,
  Tooltip,
} from "@mui/material";
import type { Account } from "../../../types/Account";
import { accountService } from "../../../services/accountService";
import CustomDataGrid, {
  type ColumnDef,
} from "../../../components/common/CustomDataGrid/CustomDataGrid";
import {
  CheckCircle,
  CircleAlert,
  Filter,
  Pencil,
  Plus,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { usePermissions } from "../../../hooks/usePermissions";
import theme from "../../../themes/theme";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { roleService } from "../../../services/roleService";
import { useNotification } from "../../../components/common/NotificationModal/NotificationProvider";
import useDebounce from "../../../hooks/useDebounce";
import { useNavigate } from "react-router-dom";

dayjs.extend(utc);
dayjs.extend(timezone);

const AdminUsers: React.FC = () => {
  const storedUser = localStorage.getItem("user");
  const currentUser = storedUser ? JSON.parse(storedUser) : null;
  const { can } = usePermissions(currentUser);

  const [users, setUsers] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filter states
  const [searchValue, setSearchValue] = useState("");
  const [usernameFilter, setUsernameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [phoneFilter, setPhoneFilter] = useState("");
  const [firstNameFilter, setFirstNameFilter] = useState("");
  const [lastNameFilter, setLastNameFilter] = useState("");
  const [addressFilter, setAddressFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState<
    "MALE" | "FEMALE" | "OTHER" | ""
  >("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ACTIVE" | "SUSPENDED" | "DELETED" | ""
  >("");
  const [isVerifiedFilter, setIsVerifiedFilter] = useState<
    "true" | "false" | ""
  >("");
  const [dateOfBirthFrom, setDateOfBirthFrom] = useState("");
  const [dateOfBirthTo, setDateOfBirthTo] = useState("");

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const debouncedSearch = useDebounce(searchValue, 400);
  const debouncedUsername = useDebounce(usernameFilter, 400);
  const debouncedEmail = useDebounce(emailFilter, 400);
  const debouncedPhone = useDebounce(phoneFilter, 400);
  const debouncedFirstName = useDebounce(firstNameFilter, 400);
  const debouncedLastName = useDebounce(lastNameFilter, 400);
  const debouncedAddress = useDebounce(addressFilter, 400);
  const debouncedRole = useDebounce(roleFilter, 400);

  const [roles, setRoles] = useState<any[]>([]);

  const notification = useNotification();
  const navigate = useNavigate();
  const ACTION_BUTTON_WIDTH = 200;

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const res = await roleService.get();
        if (res.success) setRoles(res.data);
      } catch (err) {
        console.error("Lỗi tải roles:", err);
      }
    };
    loadRoles();
  }, []);

  /** Lấy danh sách user */
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await accountService.get(page, pageSize, {
        search: debouncedSearch || undefined,
        username: debouncedUsername || undefined,
        email: debouncedEmail || undefined,
        firstName: debouncedFirstName || undefined,
        lastName: debouncedLastName || undefined,
        phone: debouncedPhone || undefined,
        address: debouncedAddress || undefined,
        roleName: debouncedRole || undefined,
        gender: genderFilter || undefined,
        status: statusFilter || undefined,
        isVerified:
          isVerifiedFilter === "" ? undefined : isVerifiedFilter === "true",
        dateOfBirthFrom: dateOfBirthFrom || undefined,
        dateOfBirthTo: dateOfBirthTo || undefined,
      });

      if (res.success) {
        setUsers(res.data);
        setTotalCount(res.totalCount);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Reset page khi filter thay đổi
  useEffect(() => {
    setPage(0);
  }, [
    debouncedSearch,
    debouncedUsername,
    debouncedEmail,
    debouncedPhone,
    debouncedFirstName,
    debouncedLastName,
    debouncedAddress,
    debouncedRole,
    genderFilter,
    statusFilter,
    isVerifiedFilter,
    dateOfBirthFrom,
    dateOfBirthTo,
    pageSize,
  ]);

  useEffect(() => {
    fetchUsers();
  }, [
    page,
    pageSize,
    debouncedSearch,
    debouncedUsername,
    debouncedEmail,
    debouncedPhone,
    debouncedFirstName,
    debouncedLastName,
    debouncedAddress,
    debouncedRole,
    genderFilter,
    statusFilter,
    isVerifiedFilter,
    dateOfBirthFrom,
    dateOfBirthTo,
  ]);

  const handleRemoveFilter = (key: string) => {
    switch (key) {
      case "search":
        setSearchValue("");
        break;
      case "username":
        setUsernameFilter("");
        break;
      case "email":
        setEmailFilter("");
        break;
      case "phone":
        setPhoneFilter("");
        break;
      case "firstName":
        setFirstNameFilter("");
        break;
      case "lastName":
        setLastNameFilter("");
        break;
      case "address":
        setAddressFilter("");
        break;
      case "gender":
        setGenderFilter("");
        break;
      case "role":
        setRoleFilter("");
        break;
      case "status":
        setStatusFilter("");
        break;
      case "verified":
        setIsVerifiedFilter("");
        break;
      case "dob":
        setDateOfBirthFrom("");
        setDateOfBirthTo("");
        break;
    }
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setUsernameFilter("");
    setEmailFilter("");
    setPhoneFilter("");
    setFirstNameFilter("");
    setLastNameFilter("");
    setAddressFilter("");
    setGenderFilter("");
    setRoleFilter("");
    setStatusFilter("");
    setIsVerifiedFilter("");
    setDateOfBirthFrom("");
    setDateOfBirthTo("");
  };

  const activeFilters = useMemo(() => {
    const filters: { key: string; label: string }[] = [];
    if (searchValue)
      filters.push({ key: "search", label: `Tìm: ${searchValue}` });
    if (usernameFilter)
      filters.push({ key: "username", label: `User: ${usernameFilter}` });
    if (emailFilter)
      filters.push({ key: "email", label: `Email: ${emailFilter}` });
    if (firstNameFilter)
      filters.push({ key: "firstName", label: `Tên: ${firstNameFilter}` });
    if (lastNameFilter)
      filters.push({ key: "lastName", label: `Họ: ${lastNameFilter}` });
    if (phoneFilter)
      filters.push({ key: "phone", label: `SĐT (Tất cả): ${phoneFilter}` });
    if (addressFilter)
      filters.push({
        key: "address",
        label: `Địa chỉ liên quan: ${addressFilter}`,
      });
    if (genderFilter)
      filters.push({ key: "gender", label: `Giới tính: ${genderFilter}` });
    if (roleFilter)
      filters.push({ key: "role", label: `Vai trò: ${roleFilter}` });
    if (statusFilter)
      filters.push({ key: "status", label: `Trạng thái: ${statusFilter}` });
    if (isVerifiedFilter)
      filters.push({
        key: "verified",
        label: isVerifiedFilter === "true" ? "Đã xác minh" : "Chưa xác minh",
      });
    if (dateOfBirthFrom || dateOfBirthTo) {
      filters.push({
        key: "dob",
        label: `Ngày sinh: ${dateOfBirthFrom || "..."} → ${
          dateOfBirthTo || "..."
        }`,
      });
    }
    return filters;
  }, [
    searchValue,
    usernameFilter,
    emailFilter,
    phoneFilter,
    firstNameFilter,
    lastNameFilter,
    addressFilter,
    genderFilter,
    roleFilter,
    statusFilter,
    isVerifiedFilter,
    dateOfBirthFrom,
    dateOfBirthTo,
  ]);

  /** Xóa (Soft Delete) các user đã chọn */
  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;

    if (
      !window.confirm(
        "Bạn có chắc muốn vô hiệu hóa (xóa mềm) các tài khoản đã chọn? Dữ liệu lịch sử vẫn sẽ được giữ lại."
      )
    )
      return;

    try {
      await Promise.all(selectedIds.map((id) => accountService.delete(id)));

      await fetchUsers();

      setSelectedIds([]);

      notification.showModal(
        "success",
        "Thành công!",
        `Đã vô hiệu hóa ${selectedIds.length} tài khoản.`
      );
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Không thể vô hiệu hóa tài khoản.";

      notification.showModal("error", "Lỗi!", errorMessage);
    }
  };

  /** Cấu hình cột */
  const columns: ColumnDef[] = useMemo(() => {
    const baseColumns: ColumnDef[] = [
      {
        id: "stt",
        label: "",
        filterable: false,
        renderCell: (params: any) =>
          params.api.getRowIndexRelativeToVisibleRows(params.row._id) + 1,
      },
      { id: "username", label: "Username", flex: 1 },
      {
        id: "fullName",
        label: "Họ tên",
        flex: 1,
        renderCell: (params: any) =>
          `${params.row.firstName || ""} ${params.row.lastName || ""}`,
      },
      { id: "email", label: "Email", flex: 1 },
      {
        id: "phone",
        label: "Số điện thoại",
        flex: 2,
        renderCell: (params: any) => {
          const mainPhone = params.row.phone; // SĐT tài khoản
          const addresses = params.row.addresses || [];
          const defaultAddr = addresses.find((a: any) => a.isDefault);
          const shippingPhone = defaultAddr?.phone;

          return (
            <Box sx={{ display: "flex", flexDirection: "column", py: 1 }}>
              {/* Hiển thị SĐT chính */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Typography variant="body2" fontWeight={600}>
                  {mainPhone || ""}
                </Typography>
                <Chip
                  label="Chính"
                  size="small"
                  sx={{ height: 16, fontSize: "0.6rem", bgcolor: "grey.200" }}
                />
              </Box>

              {/* Nếu có SĐT nhận hàng mặc định và nó KHÁC SĐT chính thì mới hiện thêm */}
              {shippingPhone && shippingPhone !== mainPhone && (
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    mt: 0.5,
                  }}
                >
                  <Typography variant="caption" color="text.secondary">
                    {shippingPhone}
                  </Typography>
                  <Chip
                    label="Giao hàng"
                    color="success"
                    variant="outlined"
                    size="small"
                    sx={{ height: 16, fontSize: "0.55rem" }}
                  />
                </Box>
              )}
            </Box>
          );
        },
      },
      {
        id: "address",
        label: "Địa chỉ (Mặc định)",
        flex: 2,
        renderCell: (params: any) => {
          const addresses = params.row.addresses || [];

          if (addresses.length === 0) {
            return (
              <Typography variant="caption" color="text.disabled">
                Chưa có địa chỉ
              </Typography>
            );
          }

          const defaultAddr =
            addresses.find((a: any) => a.isDefault) || addresses[0];

          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Tooltip
                arrow
                title={
                  <Box p={0.5}>
                    <Typography
                      variant="caption"
                      fontWeight="bold"
                      display="block"
                      mb={0.5}
                    >
                      Tất cả địa chỉ ({addresses.length}):
                    </Typography>
                    {addresses.map((a: any, idx: number) => (
                      <Typography
                        key={a._id}
                        variant="caption"
                        display="block"
                        sx={{
                          borderBottom:
                            idx !== addresses.length - 1
                              ? "1px solid rgba(255,255,255,0.2)"
                              : "none",
                          py: 0.5,
                        }}
                      >
                        - {a.address} ({a.phone}){" "}
                        {a.isDefault ? "[Mặc định]" : ""}
                      </Typography>
                    ))}
                  </Box>
                }
              >
                <Typography
                  variant="body2"
                  noWrap
                  sx={{ maxWidth: 250, cursor: "help" }}
                >
                  {defaultAddr.address}
                </Typography>
              </Tooltip>
              {addresses.length > 1 && (
                <Chip
                  label={`+${addresses.length - 1}`}
                  size="small"
                  variant="outlined"
                  sx={{
                    height: 20,
                    fontSize: "0.65rem",
                    bgcolor: "primary.50",
                    borderColor: "primary.200",
                    color: "primary.700",
                  }}
                />
              )}
            </Box>
          );
        },
      },
      {
        id: "gender",
        label: "Giới tính",
        renderCell: (params: any) => {
          const genderMap: Record<
            string,
            { label: string; color: "primary" | "info" | "default" }
          > = {
            MALE: { label: "NAM", color: "primary" },
            FEMALE: { label: "NỮ", color: "info" },
            OTHER: { label: "KHÁC", color: "default" },
          };
          const g = params.row.gender;
          if (!g) return null;
          return (
            <Chip
              label={genderMap[g].label}
              color={genderMap[g].color}
              size="small"
              variant="outlined"
              sx={{ minWidth: 80 }}
            />
          );
        },
      },
      {
        id: "role",
        label: "Vai trò",
        renderCell: (params: any) => params.row.role?.name || "",
      },
      {
        id: "voucherCount",
        label: "Voucher",
        renderCell: (params: any) => {
          const count = params.row.voucherCount ?? 0;

          return (
            <Chip
              icon={<Ticket size={14} />}
              label={`${count}`}
              size="small"
              variant="outlined"
              color={count > 0 ? "primary" : "default"}
              sx={{ minWidth: 70 }}
            />
          );
        },
      },
      {
        id: "status",
        label: "Trạng thái",
        renderCell: (params: any) => {
          const colorMap: Record<string, "success" | "warning" | "default"> = {
            ACTIVE: "success",
            SUSPENDED: "warning",
            DELETED: "default",
          };
          return (
            <Chip
              label={params.row.status}
              color={colorMap[params.row.status] || "default"}
              size="small"
              variant="filled"
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
      {
        id: "avatarUrl",
        label: "Avatar",
        renderCell: (params: any) =>
          params.row.avatarUrl ? (
            <Avatar
              src={params.row.avatarUrl}
              alt={params.row.username || "avatar"}
              sx={{ width: 35, height: 35 }}
            />
          ) : null,
        sortable: false,
      },
      {
        id: "dateOfBirth",
        label: "Ngày sinh",
        renderCell: (params: any) =>
          params.row.dateOfBirth
            ? dayjs
                .utc(params.row.dateOfBirth)
                .tz("Asia/Ho_Chi_Minh")
                .format("DD/MM/YYYY")
            : "",
      },
      {
        id: "createdAt",
        label: "Ngày tạo",
        renderCell: (params: any) =>
          dayjs
            .utc(params.row.createdAt)
            .tz("Asia/Ho_Chi_Minh")
            .format("DD/MM/YYYY"),
      },
      {
        id: "isVerified",
        label: "Xác minh",
        renderCell: (params: any) => {
          const verified = params.row.isVerified;
          const Icon = verified ? CheckCircle : CircleAlert;
          return (
            <Chip
              label={verified ? "Đã xác minh" : "Chưa xác minh"}
              color={verified ? "success" : "default"}
              size="small"
              variant="filled"
              icon={<Icon size={16} />}
              sx={{ minWidth: 100 }}
            />
          );
        },
      },
    ];

    if (can("accounts", "update")) {
      baseColumns.push({
        id: "actions",
        label: "Sửa",
        renderCell: (params: any) => (
          <Pencil
            onClick={() => {
              navigate(`${params.row._id}`);
            }}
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

  const handleAdd = () => {
    // Điều hướng đến /admin/users/new
    navigate("new");
  };

  return (
    <Box>
      {/* Header + buttons */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Typography variant="h5" fontWeight="bold">
          Danh sách người dùng
        </Typography>

        <Box display="flex" gap={2}>
          {can("accounts", "create") && (
            <Button
              variant="contained"
              color="success"
              onClick={handleAdd}
              startIcon={<Plus size={20} />}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Thêm người dùng
            </Button>
          )}
          {can("accounts", "delete") && (
            <Button
              variant="outlined"
              color="error"
              disabled={selectedIds.length === 0}
              onClick={handleDeleteSelected}
              sx={{ minWidth: ACTION_BUTTON_WIDTH }}
            >
              Vô hiệu hóa người đã chọn
            </Button>
          )}
          {can("accounts", "read") && (
            <Button
              variant="outlined"
              color="warning"
              onClick={() => navigate("/admin/users/trash")}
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

      {/* Active filters */}
      {activeFilters.length > 0 ? (
        <Box
          display="flex"
          gap={1}
          mb={2}
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <Typography
            variant="body2"
            component="span"
            sx={{
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              lineHeight: 1,
            }}
          >
            <Filter fontSize="small" aria-hidden />
          </Typography>

          {activeFilters.map((filter) => (
            <Chip
              key={filter.key}
              label={filter.label}
              onDelete={() => handleRemoveFilter(filter.key)}
              color="primary"
              variant="outlined"
              size="small"
            />
          ))}
          <Button
            size="small"
            variant="text"
            color="error"
            onClick={handleResetFilters}
            sx={{ ml: 1 }}
          >
            Xóa tất cả
          </Button>
        </Box>
      ) : (
        <Box
          display="flex"
          gap={1}
          mb={2}
          sx={{ flexWrap: "wrap", alignItems: "center" }}
        >
          <Typography
            variant="body2"
            component="span"
            sx={{
              fontWeight: 500,
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              lineHeight: 1,
            }}
          >
            <Filter fontSize="small" aria-hidden />
          </Typography>
          <Chip
            label="Chưa lọc"
            color="default"
            variant="outlined"
            size="small"
          />
        </Box>
      )}

      {/* Table */}
      {loading ? (
        <CircularProgress sx={{ display: "block", mx: "auto", mt: 4 }} />
      ) : (
        <CustomDataGrid
          rows={users}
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
        <Box sx={{ width: 400, p: 3 }}>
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
              <X />
            </Button>
          </Box>

          <TextField
            label="Tìm kiếm (username/email/họ tên...)"
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
            }}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Divider sx={{ mb: 2 }}>Chi tiết</Divider>

          <TextField
            label="Username"
            value={usernameFilter}
            onChange={(e) => setUsernameFilter(e.target.value)}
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
            label="Họ"
            value={firstNameFilter}
            onChange={(e) => setFirstNameFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Tên"
            value={lastNameFilter}
            onChange={(e) => setLastNameFilter(e.target.value)}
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
            label="Địa chỉ"
            value={addressFilter}
            onChange={(e) => setAddressFilter(e.target.value)}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={["MALE", "FEMALE", "OTHER"]}
            value={genderFilter}
            onChange={(_, v) => setGenderFilter((v as any) || "")}
            renderInput={(params) => (
              <TextField {...params} label="Giới tính" />
            )}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            filterOptions={(x) => x}
            freeSolo
            options={roles.map((r) => r.name)}
            value={roleFilter}
            onChange={(_, v) => setRoleFilter(v ?? "")}
            renderInput={(params) => <TextField {...params} label="Vai trò" />}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={["ACTIVE", "SUSPENDED", "DELETED"]}
            value={statusFilter}
            onChange={(_, v) => setStatusFilter((v as any) || "")}
            renderInput={(params) => (
              <TextField {...params} label="Trạng thái" />
            )}
            sx={{ mb: 2 }}
          />

          <Autocomplete
            size="small"
            options={["true", "false"]}
            getOptionLabel={(opt) =>
              opt === "true" ? "Đã xác minh" : "Chưa xác minh"
            }
            value={isVerifiedFilter}
            onChange={(_, v) => setIsVerifiedFilter((v as any) || "")}
            renderInput={(params) => <TextField {...params} label="Xác minh" />}
            sx={{ mb: 2 }}
          />

          <Typography
            variant="subtitle2"
            fontWeight={600}
            sx={{ mt: 2, mb: 2 }}
          >
            Ngày sinh
          </Typography>
          <Box display="flex" gap={1}>
            <TextField
              type="date"
              label="Từ"
              value={dateOfBirthFrom}
              onChange={(e) => setDateOfBirthFrom(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
            <TextField
              type="date"
              label="Đến"
              value={dateOfBirthTo}
              onChange={(e) => setDateOfBirthTo(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
              sx={{ flex: 1 }}
            />
          </Box>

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
    </Box>
  );
};

export default AdminUsers;
