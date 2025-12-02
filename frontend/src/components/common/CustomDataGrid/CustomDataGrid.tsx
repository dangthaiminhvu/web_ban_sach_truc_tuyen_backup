import React from "react";
import { Box, Paper } from "@mui/material";
import { DataGrid, GridToolbarColumnsButton } from "@mui/x-data-grid";

import type {
  GridColDef,
  GridRenderCellParams,
  GridRowSelectionModel,
} from "@mui/x-data-grid";

export interface ColumnDef {
  id: string;
  label: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  flex?: number;
  align?: "center" | "left" | "right";
  headerAlign?: "center" | "left" | "right";
  sortable?: boolean;
  filterable?: boolean;
  renderCell?: (params: GridRenderCellParams<any>) => React.ReactNode;
}

interface CustomDataGridProps {
  rows?: any[];
  columns?: ColumnDef[];
  onSelectionChange?: (ids: string[]) => void;
  isLoading?: boolean;
  getRowId?: (row: any) => string;
  page?: number;
  pageSize?: number;
  totalCount?: number;
  onPageChange?: (newPage: number) => void;
  onPageSizeChange?: (newPageSize: number) => void;
  sx?: any;
}

const CustomDataGrid: React.FC<CustomDataGridProps> = ({
  rows = [],
  columns = [],
  onSelectionChange,
  isLoading = false,
  getRowId,
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,

  sx,
}) => {
  const gridColumns: GridColDef[] = columns.map((col) => ({
    field: col.id,
    headerName: col.label,
    width: col.width,
    minWidth: col.minWidth ?? 120,
    maxWidth: col.maxWidth,
    flex: col.flex,
    align: col.align ?? "center",
    headerAlign: col.headerAlign ?? "center",
    sortable: col.sortable ?? true,
    filterable: col.filterable ?? true,
    renderCell: (params: GridRenderCellParams<any>) => {
      let value = col.renderCell ? col.renderCell(params) : params.value;

      // nếu trống thì hiển thị "-"
      if (value === undefined || value === null || value === "") return "-";

      // nếu là string quá dài, cắt tối đa 50 ký tự
      if (typeof value === "string" && value.length > 50) {
        const shortText = value.slice(0, 50) + "...";
        return (
          <span
            title={value}
            style={{
              display: "block",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {shortText}
          </span>
        );
      }

      return value;
    },
  }));

  function CustomToolbar() {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          padding: 1,
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <GridToolbarColumnsButton />
      </Box>
    );
  }

  return (
    <Paper
      sx={{
        maxWidth: "100%",
        overflowX: "auto",
      }}
    >
      <Box sx={{ minWidth: "100%" }}>
        <DataGrid
          rows={rows}
          columns={gridColumns}
          getRowHeight={() => "auto"}
          density="standard"
          getRowId={(row) => (getRowId ? getRowId(row) : row._id ?? row.id)}
          disableRowSelectionOnClick
          checkboxSelection={true}
          onRowSelectionModelChange={(newSelection: GridRowSelectionModel) => {
            const selectedIds = Array.from(newSelection.ids) as string[];
            onSelectionChange?.(selectedIds);
          }}
          loading={isLoading}
          pagination
          paginationMode="server"
          rowCount={totalCount ?? 0}
          paginationModel={{ page: page ?? 0, pageSize: pageSize ?? 10 }}
          onPaginationModelChange={(model) => {
            if (onPageChange) onPageChange(model.page);
            if (onPageSizeChange && model.pageSize !== pageSize)
              onPageSizeChange(model.pageSize);
          }}
          pageSizeOptions={[10, 20, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10, page: 0 } },
          }}
          showToolbar
          slots={{
            toolbar: CustomToolbar,
          }}
          localeText={{
            toolbarColumns: "Cột",
          }}
          sx={[
            {
              "& .MuiDataGrid-cell": {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
                WebkitLineClamp: 0.5,
                wordBreak: "break-word",
                lineHeight: 1.5,
              },
            },
            {
              minWidth: "100%",
              "& .MuiDataGrid-main": {
                overflowX: "auto !important",
              },
            },
            {
              "& .MuiDataGrid-cell": {
                display: "flex",
                alignItems: "center", // căn giữa theo chiều dọc
              },
              "& .MuiDataGrid-columnHeader": {
                display: "flex",
                alignItems: "center", // căn giữa header theo chiều dọc
              },
            },
            {
              width: "100%", // Luôn fit 100% container
              "& .MuiDataGrid-columnHeaderTitle": {
                textAlign: "center",
                fontWeight: "bold",
                fontSize: 16,
              },
              "& .MuiDataGrid-row:nth-of-type(odd)": {
                backgroundColor: "#ecf7ffff",
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: "#ffffff",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#e9ffe9ff",
              },
            },
            sx,
          ]}
        />

        {/* CSS cho chế độ in */}
        <style>
          {`
            @media print {
              .MuiDataGrid-toolbarContainer,
              .MuiDataGrid-footerContainer,
              button {
                display: none !important;
              }
              .MuiDataGrid-root {
                width: 100% !important;
                overflow: visible !important;
              }
            }
          `}
        </style>
      </Box>
    </Paper>
  );
};

export default CustomDataGrid;
