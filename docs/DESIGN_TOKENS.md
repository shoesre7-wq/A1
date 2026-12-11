# EIOS Institutional Financial & Business Design System (v2.0)

Dokumen ini mendefinisikan **Design Tokens** resmi aplikasi Enterprise Intelligence OS (EIOS) yang diimplementasikan di `src/design/tokens.ts` dan `src/styles/tokens.css`.

## 1. Filosofi Visual
- **Aesthetic**: *Executive Financial Terminal & Boardroom Ledger* — presisi angka tabular, hierarki permukaan berlapis, kontras tinggi tanpa dekorasi berlebihan atau warna neon/ungu pada dark mode.
- **Dual Theme**:
  - **Obsidian Financial Ledger (`dark`)**: kanvas `#080C14`, sidebar `#0C121D`, kartu `#111826`, elevasi `#162033` dengan top-hairline highlight halus.
  - **Private Banking Ivory (`light`)**: kanvas `#F3F5F8`, sidebar & kartu `#FFFFFF`, batas hairline `rgba(15, 23, 42, 0.07–0.12)`.

## 2. Semantic Financial Color Tokens
| Token | Light | Dark | Makna Finansial |
| :--- | :--- | :--- | :--- |
| `--brand-primary` | `#1D6FE2` | `#3B82F6` | Aksi utama, jangkar pendapatan & aset |
| `--brand-gold` | `#C8922A` | `#E0A93B` | Penekanan eksekutif, CAPEX, benchmark |
| `--fin-profit` | `#059669` | `#34D399` | Laba bersih, surplus kas, varians menguntungkan |
| `--fin-loss` | `#DC2626` | `#FB7185` | Defisit, beban risiko tinggi, varians merugikan |
| `--fin-warning` | `#B45309` | `#FBBF24` | Pajak, ambang batas anggaran, otorisasi tertunda |
| `--fin-asset` | `#1D6FE2` | `#60A5FA` | Total aset, pendapatan usaha, modal aktif |
| `--fin-liability` | `#0F766E` | `#2DD4BF` | Liabilitas, fasilitas kredit, working capital |

## 3. Tipografi
- **Display / Heading**: `Plus Jakarta Sans` (`letter-spacing: -0.018em`, bobot 600–700).
- **UI / Body**: `DM Sans` (keterbacaan optimal untuk label, form, dan analitik).
- **Financial Figures / Ledger / Code**: `JetBrains Mono` dengan `font-variant-numeric: tabular-nums lining-nums` agar seluruh kolom Rupiah/USD sejajar vertikal.

## 4. Reactive Density Tokens (`data-density` + `@container style`)
Pengguna dapat mengganti mode kerapatan antarmuka secara langsung dari Top Bar maupun Pengaturan Aplikasi:
- **`compact` (Terminal)**: padding panel `0.75rem 0.875rem`, baris tabel rapat (`0.375rem`) untuk analisis dense ledger.
- **`comfortable` (Executive — default)**: keseimbangan ruang napas dan kepadatan data.
- **`spacious` (Boardroom)**: ruang luas (`1.375rem 1.5rem`) untuk presentasi rapat direksi.

## 5. Palet Chart Institusi (`FINANCIAL_CHART_PALETTE`)
Dipakai seragam pada **ECharts 6** (Sankey P&L Flow, Financial Health Radar, Capital Treemap, Radial Gauges) dan **Recharts 3** (Financial Waterfall, Bar Comparison, Trend Area/Line, Scatter):
- Primary (Revenue/Asset): `#2563EB`
- Positive (Net Income/Surplus): `#10B981`
- Gold (Margin/Tax/Benchmark): `#C8922A` / `#D97706`
- Secondary (Treasury/Liability): `#0D9488`
- Negative (COGS/OpEx/Risk): `#E11D48`
- Accent (Cash Liquidity): `#0284C7`
- Neutral (Baseline): `#64748B`
