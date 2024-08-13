import { DataTableFilterMeta } from "primereact/datatable";

// Define the interface for the filter state
export interface FilterState extends DataTableFilterMeta {
    global: { value: string | null, matchMode: FilterMatchMode },
    name: { value: string | null, matchMode: FilterMatchMode },
    email: { value: string | null, matchMode: FilterMatchMode },
  }
  
  // Define the FilterMatchMode enum if not already defined
  enum FilterMatchMode {
    CONTAINS = 'contains',
    STARTS_WITH = 'startsWith',
    ENDS_WITH = 'endsWith'
  }