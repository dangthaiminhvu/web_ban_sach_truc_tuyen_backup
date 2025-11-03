// 📁 src/components/common/CustomDataGrid/CustomDataGrid.tsx
import React from "react";
import { Paper } from "@mui/material";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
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

  // Chuyển ColumnDef[] thành GridColDef[]
  const gridColumns: GridColDef[] = columns.map((col) => ({
    field: col.id,
    headerName: col.label,
    width: col.width,
    minWidth: col.minWidth ?? 120,
    flex: col.flex ?? (col.width ? undefined : 1),
    align: col.align ?? "center",
    headerAlign: col.headerAlign ?? "center",
    sortable: col.sortable ?? true,
    filterable: col.filterable ?? true,
    renderCell: col.renderCell,
  }));

  return (
    <Paper sx={{ width: "100%", overflowX: "auto", mt: 3 }}>
      <DataGrid
        rows={rows}
        columns={gridColumns}
        getRowId={(row) => (getRowId ? getRowId(row) : row._id ?? row.id)}
        pageSizeOptions={[10, 20, 50]}
        autoHeight
        disableRowSelectionOnClick
        checkboxSelection={showAdminFeatures}
        onRowSelectionModelChange={(newSelection) =>
          onSelectionChange?.(newSelection as unknown as string[])
        }
        initialState={{
          pagination: { paginationModel: { pageSize: 10, page: 0 } },
          density: "compact",
        }}
        loading={isLoading}
        slots={{ toolbar: GridToolbar }}
        localeText={{
          toolbarColumns: "Cột",
          toolbarFilters: "Bộ lọc",
          toolbarDensity: "Mật độ",
        }}
        sx={[
          {
            "& .MuiDataGrid-columnHeaderTitle": {
              textAlign: "center",
              fontWeight: "bold",
              fontSize: 18,
            },
            "& .MuiDataGrid-row:nth-of-type(odd)": {
              backgroundColor: "#e3f2fd",
            },
            "& .MuiDataGrid-row:nth-of-type(even)": {
              backgroundColor: "white",
            },
          },
          sx,
        ]}
      />
    </Paper>
  );
};

export default CustomDataGrid;
