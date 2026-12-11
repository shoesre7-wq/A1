# EIOS Institutional Financial & Business Design System (v3.0)

Dokumen ini mendefinisikan **Design Tokens** resmi aplikasi Enterprise Intelligence OS (EIOS) v3.0 yang diimplementasikan di `src/design/tokens.ts`, `src/styles/tokens.css`, dan `src/index.css`.

## 1. Filosofi Visual & Dual Theme (`color-scheme` + `light-dark()`)
- **Aesthetic**: *Carbon Vault & Swiss Alabaster Editorial Terminal* — presisi angka tabular, permukaan berlapis dengan bayangan multi-lapis yang realistis, kontras tinggi (≥ 4.5:1 teks, ≥ 3:1 kontrol UI), serta bebas warna neon/ungu pada dark mode.
- **Carbon Vault (`dark`)**: kanvas karbon `#090C11`, sidebar `#0D1118`, kartu `#121821`, permukaan elevated `#18202C` dengan specular top-hairline highlight halus.
- **Alabaster Paper (`light`)**: kanvas kertas hangat `#F4F2EC`, sidebar `#FAF9F5`, kartu putih bersih `#FFFFFF`, batas hairline hangat `rgba(28, 25, 23, 0.075–0.13)`.
- **Standar Modern**: menggunakan `<meta name="color-scheme" content="light dark">`, CSS `light-dark()` dengan fallback penuh, `color-mix(in oklab, ...)` agar pencampuran warna netral bebas distorsi rona, serta dukungan `@media (prefers-contrast: more)` dan `@media (forced-colors: active)`.

## 2. Semantic Financial Color Tokens
| Token | Alabaster Light | Carbon Dark | Makna Finansial |
| :--- | :--- | :--- | :--- |
| `--brand-primary` | `#1959C7` | `#4C8DF6` | Aksi utama, jangkar pendapatan & aset |
| `--brand-gold` | `#A67214` | `#E2AE46` | Penekanan eksekutif, CAPEX, benchmark |
| `--fin-profit` | `#047857` | `#2DD4A0` | Laba bersih, surplus kas, varians menguntungkan |
| `--fin-loss` | `#BE123C` | `#FB7185` | Defisit, beban risiko tinggi, varians merugikan |
| `--fin-warning` | `#A16207` | `#F6BE42` | Pajak, ambang batas anggaran, otorisasi tertunda |
| `--fin-asset` | `#1959C7` | `#60A5FA` | Total aset, pendapatan usaha, modal aktif |
| `--fin-liability` | `#0F766E` | `#2DD4BF` | Liabilitas, fasilitas kredit, working capital |

## 3. Tipografi & Aksesibilitas
- **Display / Heading**: `Plus Jakarta Sans` dengan skala fluida WCAG-safe `clamp(1.25rem, 1.05rem + 0.65vw, 1.5625rem)`, `text-wrap: balance`, dan `letter-spacing: -0.02em`.
- **UI / Body**: `DM Sans` dengan `line-height: 1.5`, `text-wrap: pretty`, dan batas lebar paragraf `70ch`.
- **Financial Figures / Ledger / Code**: `JetBrains Mono` dengan `font-variant-numeric: tabular-nums lining-nums`.
- **Browser UI Theming**: `::selection`, `::placeholder`, `accent-color`, dan `scrollbar-color` berkontras tinggi tanpa menyempitkan target gulir (`scrollbar-width: auto`).

## 4. Interaksi & Pola Platform Web Modern
- **Top-Layer Native `<dialog>`**: `DrillDownDrawer` dan `CommandPalette` menggunakan `@starting-style`, `overlay`, dan `transition-behavior: allow-discrete` (serta fallback `data-closing` + `getAnimations()`).
- **Anchor-Positioned Tab Indicator & Scroll Fades**: tab sub-modul 1-baris menggunakan `anchor-name` / `position-anchor` yang meluncur halus dengan fallback `border-block-end` non-warna serta mask fade tepi (`@property --fade-start/--fade-end` + `animation-timeline: scroll()` + fallback `IntersectionObserver`).
- **Scrollability Affordance Shadows**: bayangan gulir otomatis (`container-type: scroll-state` + fallback `animation-timeline: scroll()`) pada tabel ledger dan navigasi sidebar.
- **Container Queries**: `.eios-kpi-card` (`container-type: inline-size`) dan `.eios-panel` menyesuaikan tipografi serta tata letak berdasarkan ruang kontainernya sendiri.
- **Same-Document View Transitions**: perpindahan modul dan pergantian tema berjalan mulus via `document.startViewTransition` (dilewati otomatis saat `prefers-reduced-motion: reduce`).
- **Reactive Density (`data-density` + `@container style`)**: `compact`, `comfortable`, dan `spacious`.

## 5. Palet Chart Institusi (`FINANCIAL_CHART_PALETTE`)
Dipakai seragam pada **ECharts 6** dan **Recharts 3**:
- Primary (Revenue/Asset): `#2563EB`
- Positive (Net Income/Surplus): `#10B981`
- Gold (Margin/Tax/Benchmark): `#C9932B` / `#D97706`
- Secondary (Treasury/Liability): `#0F766E`
- Negative (COGS/OpEx/Risk): `#E11D48`
- Accent (Cash Liquidity): `#0284C7`
- Neutral (Baseline): `#64748B`
