import './styles.css';

// Theme
export {
  RakitThemeProvider,
  useRakitTheme,
  type ColorMode,
  type RakitThemeProviderProps,
  type RakitThemeTokens,
} from './theme/ThemeProvider';

// Utils
export { cn } from './utils/cn';
export {
  formatDateTime,
  formatNumber,
  formatRupiah,
  type IndonesiaTimezone,
} from './utils/format';
export { compressImageToWebP, type CompressWebPOptions } from './utils/image';

// Protocol & Client
export {
  DEFAULT_LIST_QUERY,
  RakitApiError,
  parseListQuery,
  serializeListQuery,
  type ApiErrorBody,
  type ApiErrorEnvelope,
  type ApiResponse,
  type FilterItem,
  type FilterOp,
  type ListQueryState,
  type PaginatedResponse,
  type PaginationMeta,
  type ResponseMeta,
  type SortDirection,
  type SortItem,
} from './types/protocol';

export {
  createRakitClient,
  type RakitClient,
  type RakitClientOptions,
  type RakitRefreshOptions,
  type RakitRequestOptions,
} from './client/createRakitClient';

// Hooks
export { useDebounce } from './hooks/useDebounce';
export { useRakitList, type UseRakitListOptions } from './hooks/useRakitList';
export {
  useRakitStream,
  type StreamStatus,
  type UseRakitStreamOptions,
} from './hooks/useRakitStream';
export {
  useOptimisticVersion,
  type UseOptimisticVersionOptions,
  type VersionConflictState,
} from './hooks/useOptimisticVersion';
export { useUrlQueryState } from './hooks/useUrlQueryState';
export {
  createZodResolver,
  useRakitForm,
  type UseRakitFormOptions,
  type UseRakitFormReturn,
  type ZodLikeSchema,
} from './hooks/useRakitForm';

// Primitives
export { Button, buttonVariants, type ButtonProps } from './components/primitives/Button';
export { Input, Textarea, type InputProps, type TextareaProps } from './components/primitives/Input';
export { CurrencyInput, type CurrencyInputProps } from './components/primitives/CurrencyInput';
export { Select, type SelectOption, type SelectProps } from './components/primitives/Select';
export { Switch, type SwitchProps } from './components/primitives/Switch';
export { Badge, StatusPill, type BadgeProps, type StatusPillProps } from './components/primitives/Badge';
export { Modal, type ModalProps } from './components/primitives/Modal';
export { ConfirmDialog, type ConfirmDialogProps } from './components/primitives/ConfirmDialog';
export { ImageUpload, type ImageUploadProps } from './components/primitives/ImageUpload';
export {
  ToastProvider,
  useToast,
  type ToastInput,
  type ToastProviderProps,
  type ToastVariant,
} from './components/primitives/Toast';
export { Spinner, type SpinnerProps, type SpinnerSize } from './components/primitives/Spinner';

// Data Components
export { DataGrid, type ColumnDef, type DataGridProps } from './components/data/DataGrid';
export { FilterBar, type FilterBarProps, type FilterFieldConfig } from './components/data/FilterBar';
export { Pagination, type PaginationProps } from './components/data/Pagination';
export { EmptyState, type EmptyStateProps } from './components/data/EmptyState';
export { Skeleton } from './components/data/Skeleton';

// Layout Components
export { AppShell, type AppShellProps, type NavItem } from './components/layout/AppShell';
export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  StatCard,
  type StatCardProps,
} from './components/layout/Card';
export { Tabs, type TabItem, type TabsProps } from './components/layout/Tabs';
export { PageHeader, type PageHeaderProps } from './components/layout/PageHeader';

// Feedback & RBAC
export {
  NetworkStatusBanner,
  type NetworkStatusBannerProps,
} from './components/feedback/NetworkStatusBanner';
export { ErrorBoundary, type ErrorBoundaryProps } from './components/feedback/ErrorBoundary';
export {
  Can,
  RakitRoleProvider,
  useRakitRole,
  type CanProps,
} from './components/feedback/Can';

// Form Builder
export {
  FormField,
  FormSubmitButton,
  RakitForm,
  type FormFieldProps,
  type RakitFormProps,
} from './components/form/RakitForm';

// Thermal Print Helper
export {
  PrintSheet,
  ReceiptDivider,
  ReceiptRow,
  useThermalPrint,
  type PrintSheetProps,
  type ThermalPaperWidth,
} from './components/print/PrintSheet';

// Multi-page Print Area
export { PrintPortal, printWhenImagesReady, type PrintPortalProps } from './components/print/PrintPortal';
