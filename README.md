# rakit-fe-react (`@rakit/fe-react`)

**`rakit-fe-react`** adalah internal Frontend UI & Application Framework berbasis **React + TypeScript + Tailwind CSS** untuk merakit aplikasi web modern (SaaS, POS, Backoffice, Dashboard) dengan cepat, konsisten, dan langsung sinkron dengan kontrak API **`rakit-be-rust`**.

Dirancang sebagai **repo mandiri** yang dipasang ke dalam aplikasi konsumen (seperti **MejaQ**) melalui **Git Submodule** (`frameworks/rakit-fe-react`), sehingga tetap *reusable* lintas proyek sekaligus menyatu mulus dalam satu build Docker.

---

## Filosofi & Tujuan

- **Themeable (Multi-Produk):** Seluruh warna, radius, dan tipografi dikendalikan melalui **CSS Variables** (`--rakit-primary`, `--rakit-accent`, dll.) sehingga dapat dipakai di **MejaQ** maupun proyek lain tanpa mengubah kode komponen.
- **Anti-Bentrok Tailwind v4:** Setiap komponen memakai utility **`cn()` (`clsx` + `tailwind-merge`)** dan **`cva` (`class-variance-authority`)** dengan ekspor token CSS terisolasi (`@theme` / `@layer components`) sehingga `className` override dari aplikasi konsumen selalu menang bersih tanpa konflik spesifisitas.
- **Headless Core, Custom Skin:** Komponen kompleks seperti `DataGrid`, `Modal`, `Drawer`, dan `Select` membungkus engine *headless* teruji (**TanStack Table** & **Radix UI**) agar aksesibilitas, keyboard navigation, dan performa tetap prima sementara tampilan & API 100% milik kita.
- **Sinkron 1:1 dengan `rakit-be-rust`:** Protokol query `DataGrid` + `FilterBar` (termasuk operator `eq`, `in`, `gte`, `lte`), validasi error per-field (`422`), `Idempotency-Key`, `409 VERSION_CONFLICT`, dan SSE ticket memakai kontrak standar yang sama.

---

## Stack Teknologi

| Komponen | Teknologi | Peran |
| :--- | :--- | :--- |
| **Core** | **React 19** + **TypeScript 5** | Fondasi komponen & *strict type safety* |
| **Build & Bundler** | **Vite (Library Mode)** / **`tsup`** | Output ESM + `.d.ts` (*tree-shakable*) |
| **Styling & Tokens** | **Tailwind CSS v4** + **`clsx`** + **`tailwind-merge`** + **`cva`** | Design tokens CSS Variables, anti-konflik override `className`, light/dark mode |
| **Headless Primitives** | **Radix UI** + **TanStack Table** | Aksesibilitas Modal/Select/Drawer & engine tabel tingkat lanjut |
| **Server State** | **TanStack Query** *(peer)* | Caching list/detail, deduplikasi request, & *auto-refetch* setelah mutasi |
| **Form & Validation** | **React Hook Form** + **Zod** *(peer)* | Validasi form & pemetaan otomatis `error.details.fields` (`422`) |
| **Icons** | **Lucide React** | Set ikon konsisten & ringan |
| **Katalog Visual** | **Storybook** | Dokumentasi & playground komponen terpisah |

---

## Daftar Komponen & Modul

### 1. Primitives (Komponen Dasar)
- [x] **`Button`:** Varian (`primary`, `secondary`, `outline`, `ghost`, `danger`), ukuran (`sm`, `md`, `lg`), state `loading` + spinner, dukungan `leftIcon` / `rightIcon`.
- [x] **`Input`, `Textarea`, `NumberInput` & `CurrencyInput`:** Format otomatis Rupiah (`Rp 15.000` dengan nilai integer bersih untuk `BIGINT`), prefix/suffix, error state.
- [x] **`Select`, `MultiSelect` & `Combobox`:** Pencarian opsi, *async search*, dan dukungan pilihan modifier.
- [x] **`Checkbox`, `RadioGroup` & `Switch`:** Termasuk toggle cepat (misal stok tersedia/habis atau buka/tutup outlet).
- [x] **`ImageUpload` / `Dropzone`:** Drag-and-drop upload dengan preview serta kompresi gambar sisi browser ke **`WebP`** sebelum dikirim ke MinIO/S3.
- [x] **`Badge` & `StatusPill`:** Label status terstandar (misal `queued`, `preparing`, `ready`, `active`, `expired`).
- [x] **`Modal`, `Drawer` / `BottomSheet` & `ConfirmDialog`:** Responsif (*BottomSheet* di mobile untuk modifier/keranjang, *Modal* di desktop).
- [x] **`Toast` & `Alert`:** Notifikasi otomatis untuk aksi sukses, error jaringan, atau `409 VERSION_CONFLICT`; wadah toast aman di layar HP (selebar layar dengan margin, *safe area*), kanan atas mulai `sm`, posisi bisa diubah via `viewportClassName`.
- [x] **`Skeleton` & `EmptyState`:** Placeholder loading dan kondisi data kosong yang rapi.

### 2. Data & Filtering (Komponen Utama Backoffice & SaaS)
- [x] **`DataGrid` *(Controlled & Headless-Friendly)*:**
  - Menerima `data`, `pagination`, `loading`, dan `onQueryChange` (tidak *hardcode* `fetch` di dalam komponen) agar kompatibel penuh dengan **TanStack Query** (*caching* & *auto-refresh* pasca-mutasi).
  - Server-side & client-side **sorting**, **pagination** (offset maupun cursor), **column visibility**, **row selection**, **sticky header**, dan *mobile card fallback*.
- [x] **`FilterBar`:**
  - **Search input** (*debounce* otomatis), **dropdown filter** (`eq`), **multi-select tag** (`in`), **date/number range** (`gte`/`lte`), **active filter chips**, dan **Reset Filter**.
  - Sinkronisasi state filter otomatis dengan **URL Query String** dan menghasilkan query standar `Rakit Protocol v1`.
- [x] **`useRakitList` (TanStack Query Adapter):** Hook siap pakai yang menyambungkan `FilterBar` + `DataGrid` + `createRakitClient` dengan cache key otomatis dan invalidasi mudah setelah `CREATE`/`UPDATE`/`DELETE`.

### 3. Layout, Keandalan & Utilitas Aplikasi
- [x] **`AppShell`:** Kerangka dashboard (Sidebar collapsible, Topbar, Breadcrumb, User Menu, & Dark/Light Mode switcher).
- [x] **`Card`, `StatCard` & `Tabs`:** Kartu ringkasan metrik harian & navigasi tab/kategori.
- [x] **`NetworkStatusBanner` & `ErrorBoundary`:** Banner otomatis saat koneksi WiFi/internet putus & menyambung kembali (krusial untuk tablet KDS/Kasir) + fallback UI anti-blank-screen.
- [x] **`Can` (`PermissionGate`):** `<Can roles={['owner', 'cashier']}>` untuk menyembunyikan aksi sensitif sinkron dengan RBAC backend.
- [x] **`RakitThemeProvider`:** Penyedia tema & dark mode berbasis CSS Variables.
- [x] **`createRakitClient` (HTTP & SSE Client):**
  - Otomatis menyisipkan `Idempotency-Key` (saat `{ idempotent: true }`), `ETag` (`304 Not Modified`), dan parsing standar `ApiError` termasuk `details.fields` (`422`) untuk React Hook Form.
  - Opsi `refresh: { path }` (v0.4): saat `401`, client memanggil endpoint refresh (cookie `HttpOnly`) sekali untuk semua request yang gagal bersamaan, diserialkan antar-tab via Web Locks API (refresh token sekali pakai), lalu mengulang request asal sekali dengan header yang sama (termasuk `Idempotency-Key`). `skipAuthRefresh` untuk request seperti `login`; `onUnauthorized` dipanggil bila refresh gagal.
  - Helper `useRakitStream` untuk SSE (*Server-Sent Events*) lengkap dengan *auto-reconnect* dan *short-lived ticket*.
- [x] **`useOptimisticVersion`:** Hook bantu menangani kolom `version` dan alur *refresh-on-conflict* (`409 VERSION_CONFLICT`).
- [x] **Formatters Lokal Indonesia (`utils/format.ts`):** `formatRupiah(15000)`, `formatNumber`, & `formatDateTime` (`WIB/WITA/WIT`).

---

## Protokol Kontrak FE ↔ BE (`Rakit Protocol v1`)

`rakit-fe-react` berkomunikasi dengan `rakit-be-rust` menggunakan kontrak baku berikut:

- **Query List (`FilterBar` + `DataGrid`):**
  ```text
  GET /api/v1/resource?page=1&limit=20&sort=-created_at,name&search=mie&filter[status]=active&filter[category_id][in]=1,2&filter[created_at][gte]=2026-12-01&filter[created_at][lte]=2026-12-10
  ```
- **Response Paginasi (`PaginatedResponse<T>`):**
  ```json
  {
    "data": [],
    "pagination": { "page": 1, "limit": 20, "total": 145, "total_pages": 8, "next_cursor": null },
    "meta": { "request_id": "req_01j..." }
  }
  ```
- **Response Error (`ApiError` — termasuk `409 Conflict` & `422 Validation`):**
  ```json
  {
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Input tidak valid.",
      "details": {
        "fields": { "name": "Wajib diisi", "price": "Harus lebih dari 0" }
      }
    },
    "meta": { "request_id": "req_01j..." }
  }
  ```

---

## Rangka / Struktur Repo

```text
rakit-fe-react/
├── package.json                # Package "@rakit/fe-react" (peerDeps: react, react-dom, @tanstack/react-query)
├── tsconfig.json
├── vite.config.ts              # Build library (ESM + d.ts)
├── .storybook/                 # Konfigurasi Storybook
├── src/
│   ├── index.ts                # Public barrel exports
│   ├── theme/
│   │   ├── tokens.css          # CSS Variables & Tailwind v4 @theme tokens (light & dark)
│   │   └── ThemeProvider.tsx   # RakitThemeProvider & theme hook
│   ├── utils/
│   │   ├── cn.ts               # clsx + tailwind-merge helper
│   │   ├── format.ts           # formatRupiah, formatDateTime (WIB/WITA/WIT)
│   │   └── image.ts            # Kompresi client-side ke WebP
│   ├── components/
│   │   ├── primitives/         # Button, Input, CurrencyInput, Select, Switch, ImageUpload, Badge, Modal, Drawer, Toast
│   │   ├── data/               # DataGrid, FilterBar, Pagination, EmptyState, Skeleton
│   │   ├── layout/             # AppShell, Card, StatCard, Tabs, PageHeader
│   │   └── feedback/           # NetworkStatusBanner, ErrorBoundary, Can (PermissionGate)
│   ├── hooks/                  # useDebounce, useUrlQueryState, useRakitList, useRakitStream, useOptimisticVersion
│   ├── client/                 # createRakitClient, error/field-error mapper, Idempotency-Key helper
│   └── types/                  # Kontrak TypeScript (ApiResponse, PaginatedResponse, ListQuery, ApiError)
├── stories/                    # Storybook stories untuk setiap komponen
└── README.md
```

---

## Cara Menggunakan via Git Submodule (Contoh: MejaQ)

Pasang repo ini sebagai **Git Submodule** di dalam aplikasi konsumen (sehingga berada dalam satu *build context* Docker):

```bash
git submodule add <git-url-rakit-fe-react> frameworks/rakit-fe-react
```

Kemudian hubungkan di `MejaQ/web/package.json` (atau lewat `pnpm-workspace.yaml` di root `MejaQ/`):
```json
{
  "dependencies": {
    "@rakit/fe-react": "file:../frameworks/rakit-fe-react"
  }
}
```

### Contoh Pemakaian Tema, `FilterBar`, & `DataGrid`
```tsx
import { RakitThemeProvider, DataGrid, FilterBar, Button, useRakitList } from '@rakit/fe-react';
// CSS utama aplikasi (Tailwind v4): @import "tailwindcss"; lalu @import "@rakit/fe-react/tailwind.css";
// (token + varian dark: yang mengikuti kelas .dark dari RakitThemeProvider)

const mejaqTheme = {
  primary: '#0F172A',
  accent: '#FF6B00',
  accentHover: '#EA580C',
};

export function MenuManagementPage() {
  const { data, pagination, isLoading, query, setQuery } = useRakitList<MenuItem>({
    queryKey: ['admin-menu'],
    endpoint: '/api/v1/admin/menu',
  });

  return (
    <RakitThemeProvider theme={mejaqTheme}>
      <FilterBar value={query} onChange={setQuery} searchPlaceholder="Cari menu..." filters={[/* ... */]} />
      <DataGrid data={data} pagination={pagination} loading={isLoading} onQueryChange={setQuery} columns={[/* ... */]} />
      <Button variant="primary">Tambah Menu</Button>
    </RakitThemeProvider>
  );
}
```

---

## Roadmap Pengembangan (`rakit-fe-react`)

- [x] **v0.1 (MVP — Prioritas untuk MejaQ):** Setup repo Vite Library + TypeScript + Tailwind v4 (`cn`/`cva`); buat `RakitThemeProvider`, `Button`, `Input`/`CurrencyInput`, `Select`, `Switch`, `Badge`/`StatusPill`, `Modal`/`Drawer`, `Toast`, `DataGrid` (controlled), `FilterBar` (`eq`/`in`/`gte`/`lte`), `useRakitList`, `createRakitClient`, & `formatRupiah`.
- [x] **v0.2 (Dashboard, Reliabilitas & Real-Time):** `AppShell`, `Card`/`StatCard`, `Tabs`, `PageHeader`, `ConfirmDialog`, `ImageUpload` (kompresi WebP), `NetworkStatusBanner`, `ErrorBoundary`, `Can` (RBAC), `useRakitStream` (SSE auto-reconnect + short-lived ticket), `useOptimisticVersion`, dan `useUrlQueryState`.
- [x] **v0.3 (Form & Thermal Print):** Integrasi `RakitForm` + `useRakitForm` + `FormField` berbasis React Hook Form + Zod (auto-map error `422` per-field & `409` root alert), komponen cetak struk thermal `PrintSheet` (`58mm`/`80mm`) + `ReceiptRow`/`ReceiptDivider`, serta unit test `Vitest` + Testing Library (`17/17` passed).
- [x] **v0.3.1 (Patch Mobile):** Wadah `ToastProvider` tidak lagi terpotong di layar sempit (`left-4 right-4`, kanan atas `max-w-sm` mulai `sm`, menghormati `safe-area-inset-top`), `role="region"` berlabel "Notifikasi", dan prop `viewportClassName` untuk mengubah posisi (`18/18` test passed).
- [x] **v0.4 (Sesi Staf Seharian):** `createRakitClient` refresh sesi otomatis saat `401` (single-flight per tab + Web Locks lintas tab, retry sekali dengan `Idempotency-Key` yang sama, `skipAuthRefresh`), komponen `Spinner` (`role="status"`), dan unit test baru (`25/25` passed).
- [x] **v0.4.1 (Patch Mobile):** Topbar `AppShell` tidak lagi meluap di layar sempit: sisi kiri `min-w-0 flex-1` sehingga `truncate` pada `topbarLeft` bekerja, sisi kanan `shrink-0` (`26/26` test passed).
- [x] **v0.5 (Cetak Dokumen):** `PrintPortal` untuk cetak multi-halaman (kartu QR meja, label, laporan) lewat portal anak langsung `<body>` dengan `@page` yang bisa diatur (`A4`, `A5`, ...), `printWhenImagesReady()` yang menunggu semua gambar siap sebelum `window.print()`, serta aksi `PageHeader` yang turun baris di layar sempit (`30/30` test passed).
- [x] **v0.5.1 (Patch Mode Gelap):** Entri `@rakit/fe-react/tailwind.css` (token + `@custom-variant dark`) agar utilitas `dark:` Tailwind v4 mengikuti kelas `.dark` dari `RakitThemeProvider`, bukan `prefers-color-scheme` OS (`31/31` test passed).
