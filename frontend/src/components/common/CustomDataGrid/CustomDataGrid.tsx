import React from "react";
import { Paper, Box } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";

export interface ColumnDef {
  id: string;
  label: string;
  width?: number;
  minWidth?: number;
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
  role?: "user" | "manager" | "admin";
  onSelectionChange?: (ids: string[]) => void;
  isLoading?: boolean;
  getRowId?: (row: any) => string;
  sx?: any;
}

const CustomDataGrid: React.FC<CustomDataGridProps> = ({
  rows = [],
  columns = [],
  role = "user",
  onSelectionChange,
  isLoading = false,
  getRowId,
  sx,
}) => {
  const showAdminFeatures = role === "admin" || role === "manager";

  const gridColumns: GridColDef[] = columns.map((col) => ({
    field: col.id,
    headerName: col.label,
    width: col.width,
    minWidth: col.minWidth ?? 120,
    flex: col.flex ?? undefined,
    align: col.align ?? "center",
    headerAlign: col.headerAlign ?? "center",
    sortable: col.sortable ?? true,
    filterable: col.filterable ?? true,
    renderCell: col.renderCell,
  }));

  return (
    <Box>
      <Paper
        sx={{
          width: "100%",
          maxWidth: "100%",
          overflowX: "auto",
          mt: 2,
        }}
      >
        <DataGrid
          rows={rows}
          columns={gridColumns}
          getRowId={(row) => (getRowId ? getRowId(row) : row._id ?? row.id)}
          disableRowSelectionOnClick
          checkboxSelection={showAdminFeatures}
          onRowSelectionModelChange={(newSelection) =>
            onSelectionChange?.(newSelection as unknown as string[])
          }
          loading={isLoading}
          pagination
          pageSizeOptions={[10, 20, 50, 100]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10, page: 0 } },
          }}
          showToolbar
          slotProps={{
            toolbar: {
              showQuickFilter: true,
              quickFilterProps: { debounceMs: 500 },
            },
          }}
          localeText={{
            toolbarColumns: "Cột",
            toolbarFilters: "Bộ lọc",
            toolbarDensity: "Mật độ",
            toolbarExport: "Xuất dữ liệu",
            toolbarExportCSV: "Xuất CSV",
            toolbarExportPrint: "In",
          }}
          sx={[
            {
              minWidth: 1000,
              "& .MuiDataGrid-columnHeaderTitle": {
                textAlign: "center",
                fontWeight: "bold",
                fontSize: 16,
              },
              "& .MuiDataGrid-row:nth-of-type(odd)": {
                backgroundColor: "#f5f9ff",
              },
              "& .MuiDataGrid-row:nth-of-type(even)": {
                backgroundColor: "#ffffff",
              },
              "& .MuiDataGrid-row:hover": {
                backgroundColor: "#e3f2fd",
              },
            },
            sx,
          ]}
        />
      </Paper>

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
  );
};

export default CustomDataGrid;
