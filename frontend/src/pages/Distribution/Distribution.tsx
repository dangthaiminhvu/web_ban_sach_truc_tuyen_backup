import React, { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  TablePagination,
  Stack,
  Chip,
  CircularProgress,
  Container,
} from "@mui/material";
import {
  Search as SearchIcon,
  Business as BusinessIcon,
} from "@mui/icons-material";

import type { Distributor } from "../../types/Distributor";
import { distributorService } from "../../services/distributorService";
import Breadcrumbs from "../../components/common/Breadcrumbs/Breadcrumbs";

const DistributionPage: React.FC = () => {
  const [data, setData] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchDistributors = useCallback(async () => {
    setLoading(true);
    try {
      // Sử dụng 'page' trực tiếp (0-indexed) khớp với logic Backend của bạn
      const response = await distributorService.get(page, rowsPerPage, {
        search: searchQuery,
      });

      if (response.success) {
        setData(response.data || []);
        setTotalCount(response.totalCount || 0);
      }
    } catch (error) {
      console.error("Error fetching distributors:", error);
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchQuery]);

  useEffect(() => {
    fetchDistributors();
  }, [fetchDistributors]);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(event.target.value);
    setPage(0);
  };

  return (
    // Thêm font-family vào Box ngoài cùng để bắt toàn bộ nội dung bên trong kế thừa
    <Box
      sx={{
        minHeight: "100vh",
        py: 4,
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif', // Ép font hệ thống
        "& *": { fontFamily: "inherit" }, // Ép tất cả các thẻ con kế thừa font này
      }}
    >
      <Container maxWidth="xl">
        <Breadcrumbs items={[{ label: "Hệ thống nhà phân phối" }]} />

        {/* Tiêu đề chính: Giảm nhẹ độ đậm để nhìn sang trọng hơn */}
        <Typography
          variant="h4"
          sx={{ fontWeight: 700, mb: 0.5, letterSpacing: "-0.02em" }}
        >
          Nhà Phân Phối
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Danh sách các đơn vị phân phối chính thức thuộc hệ thống.
        </Typography>

        <Paper
          elevation={0}
          sx={{
            width: "100%",
            bgcolor: "background.paper",
            borderRadius: "4px", // Bo nhẹ 4px nhìn sẽ hiện đại hơn là 0 hoàn toàn
            border: "1px solid", // Thay vì bóng đổ, ta dùng viền cực mảnh
            borderColor: "divider",
          }}
        >
          {/* Search Bar */}
          <Box sx={{ p: 2.5 }}>
            <TextField
              variant="outlined" // Đổi lại outlined nhưng làm mờ viền sẽ đẹp và đồng bộ hơn standard
              size="small"
              placeholder="Tìm kiếm đối tác..."
              value={searchQuery}
              onChange={handleSearchChange}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        fontSize="small"
                        sx={{ color: "text.disabled" }}
                      />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{
                width: { xs: "100%", sm: 320 },
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                  bgcolor: "grey.50",
                },
              }}
            />
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "grey.50" }}>
                  {" "}
                  {/* Header nên có nền nhẹ để tách biệt */}
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "text.secondary",
                    }}
                  >
                    TÊN NHÀ PHÂN PHỐI
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "text.secondary",
                    }}
                  >
                    CÔNG TY CHỦ QUẢN
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "text.secondary",
                    }}
                  >
                    LIÊN HỆ
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "text.secondary",
                    }}
                  >
                    ĐỊA CHỈ
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      color: "text.secondary",
                    }}
                  >
                    TRẠNG THÁI
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                      <CircularProgress
                        size={32}
                        thickness={4}
                        sx={{ color: "grey.400" }}
                      />
                    </TableCell>
                  </TableRow>
                ) : data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                      <Typography
                        color="text.disabled"
                        sx={{ fontStyle: "italic" }}
                      >
                        Không tìm thấy dữ liệu phù hợp
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  data.map((item) => (
                    <TableRow
                      key={item._id}
                      sx={{ "&:hover": { bgcolor: "grey.50/50" } }}
                    >
                      <TableCell>
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 600 }}
                        >
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <BusinessIcon
                            sx={{ fontSize: 18, color: "text.disabled" }}
                          />
                          <Typography variant="body2">
                            {item.company?.name || "---"}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {item.phone || "---"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.contactPerson}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{ maxWidth: 280 }}
                          title={item.address}
                        >
                          {item.address || "---"}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={
                            item.status?.toLowerCase() === "active"
                              ? "Hoạt động"
                              : "Tạm dừng"
                          }
                          size="small"
                          sx={{
                            borderRadius: "6px",
                            fontWeight: 600,
                            fontSize: "0.75rem",
                            bgcolor:
                              item.status?.toLowerCase() === "active"
                                ? "#e8f5e9"
                                : "#f5f5f5",
                            color:
                              item.status?.toLowerCase() === "active"
                                ? "#2e7d32"
                                : "#757575",
                            border: "none",
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 20, 50]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            labelRowsPerPage="Dòng hiển thị:"
            sx={{ borderTop: "1px solid", borderColor: "divider" }}
          />
        </Paper>
      </Container>
    </Box>
  );
};

export default DistributionPage;
