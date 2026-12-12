# EIOS Enterprise Financial & Business Design System (v4.0 · SAP Horizon)

Spesifikasi sistem desain resmi aplikasi **Enterprise Intelligence OS (EIOS)** yang dibangun langsung dari standar **`VoltAgent/awesome-design-md` (`DESIGN.md` — SAP)** dan disesuaikan untuk kebutuhan operasional keuangan perusahaan (*General Ledger, Treasury, Costing, Budgeting, Tax, Risk & Macro Intelligence*).

## 1. Filosofi Visual (SAP Horizon Architecture)
- **Two-Storey Application Frame**: Bilah atas global tenang (`#f5f6f7`) di atas rel konteks/breadcrumb putih bersih (`#ffffff`) + navigasi vertikal datar dengan indikator aktif **SAP Blue** (`#0057d2`).
- **Flat-Band Structure**: Ruang kerja didominasi kanvas putih (`#ffffff`) yang dipisahkan oleh pita datar (`#f5f6f7` chrome, `#eaecee` neutral band, `#ebf8ff` highlight blue band) dan satu pita hero **Institutional Navy** (`#022879` → `#0040b0`) pada Executive Overview.
- **Strict Enterprise Geometry**: Sudut konsisten `4px` (`sm`), `8px` (`md` pada seluruh tombol, input, kartu, dan panel), serta `12px` (`lg` pada modal/dialog & hero frame) — tanpa elemen berbentuk *pill* berlebihan.
- **Dual Theme (`light-dark()`)**:
  - **SAP Horizon Daylight (`light`, default)**: `#ffffff` canvas, `#f5f6f7` chrome, `#0057d2` SAP Blue, `#022879` Institutional Navy, 5-tier ink ladder (`#000000` → `#223548` → `#354a5f` → `#475e75` → `#545454`).
  - **SAP Horizon Evening (`dark`, opsional)**: `#0f1621` canvas, `#151e2c` chrome, `#172233` cards, `#4d9bff` SAP Blue Bright, `#6bc0ff` Horizon Sky.

## 2. Semantic Enterprise Financial Tokens
| Token | SAP Daylight (`light`) | SAP Evening (`dark`) | Peran Bisnis & Keuangan |
| :--- | :--- | :--- | :--- |
| `--brand-primary` | `#0057D2` | `#4D9BFF` | SAP Blue — aksi utama, tab aktif, jangkar pendapatan |
| `--brand-primary-hover` | `#0040B0` | `#2C82F6` | SAP Deep Blue — hover kontrol & aksen hero |
| `--brand-gold` | `#022879` | `#6BC0FF` | Institutional Navy / Horizon Sky — penekanan eksekutif |
| `--fin-profit` | `#0B7A4B` | `#34D399` | Laba bersih, surplus kas, varians menguntungkan |
| `--fin-loss` | `#C41E3A` | `#FB7185` | Defisit, beban risiko kritis, varians merugikan |
| `--fin-warning` | `#B76E00` | `#FBBF24` | Pajak, ambang batas anggaran, otorisasi tertunda |
| `--fin-liability` | `#0F766E` | `#2DD4BF` | Liabilitas, fasilitas kredit, modal kerja |
| `--text-primary` | `#000000` | `#F4F7FB` | Judul utama (true black ink pada Daylight) |
| `--text-secondary` | `#223548` | `#C5D2E4` | Teks isi utama (SAP slate body ink) |
| `--text-muted` | `#475E75` | `#8BA0BA` | Meta label, caption, garis batas hairline |

## 3. Tipografi Variabel & Angka Tabular
- **Primary Variable Face**: `Inter` / `Source Sans 3` (pengganti terbuka resmi yang direkomendasikan `DESIGN.md` untuk *72 Brand Variable* dengan rentang bobot `350`–`700`, tracking `0`, heading rapat `1.15`, body lega `1.5`).
- **Financial Ledger Numerals**: `JetBrains Mono` dengan `font-variant-numeric: tabular-nums lining-nums` pada seluruh nilai Rupiah/USD, persentase margin, dan rasio.

## 4. Visualisasi Dashboard & Diagram Enterprise
Seluruh chart **ECharts 6**, **Recharts 3**, dan **Diagram SVG Interaktif** mengonsumsi `FINANCIAL_CHART_PALETTE`:
- **Sankey P&L Flow** (aliran Pendapatan → HPP → Laba Kotor → OpEx/Pajak → Laba Bersih)
- **Executive Financial Health Radar** (6 dimensi aktual vs benchmark institusi)
- **Enterprise Capital & Entity Treemap** (peta distribusi pendapatan & kontribusi entitas secara hierarkis)
- **12-Month Cash Flow & Liquidity Projection** (arus kas masuk/keluar & kurva cadangan kas kumulatif)
- **5×5 Enterprise Risk Exposure Heatmap** (matriks probabilitas × dampak lintas risiko keuangan)
- **Interactive Financial Architecture & Value-Chain Flow Diagrams** (diagram alur transaksi → GL → konsolidasi → treasury/pajak → keputusan direksi yang dapat diklik langsung ke modulnya)
- **P&L Waterfall Bridge, Radial Gauges & Multi-Entity Margin Trend**
