# Panduan Modul & Alur Berpikir Logis — Enterprise Intelligence OS (EIOS)

Bayangkan sebuah perusahaan yang sedang bertumbuh pesat: tim pengadaan menerbitkan puluhan PO setiap minggu, tim keuangan menutup buku di akhir bulan, tim pajak menyiapkan rekonsiliasi fiskal, sementara direksi harus segera menjawab pertanyaan besar — *"Jika kurs dolar naik dan biaya bahan baku melonjak, berapa sisa kas bebas kita dan proyek mana yang tetap aman dijalankan?"*

Di banyak perusahaan, jawaban atas pertanyaan sederhana itu tersebar di puluhan file Excel yang terpisah dan saling bertabrakan. **EIOS hadir untuk menyatukan seluruh denyut nadi keuangan, operasional, dan intelijen ekonomi perusahaan ke dalam satu alur berpikir yang jernih, aman, dan terukur.**

Agar pengalaman kerja semakin fokus dan tidak membingungkan, seluruh **34 menu yang sebelumnya terpisah atau tumpang tindih telah kami gabungkan menjadi 20 modul terpadu tanpa duplikasi** yang terbagi ke dalam **4 Pilar Utama**. Setiap modul serumpun kini hadir rapi sebagai sub-tab di satu rumah yang sama—tidak ada lagi fitur ganda, namun tidak satu pun kemampuan analitik yang hilang.

---

## 1. Peta Penyederhanaan Modul (34 Menu → 20 Modul Bersih)

Sebelum masuk ke cerita alur kerjanya, berikut daftar modul yang memiliki fungsi sama atau saling beririsan yang telah digabungkan langsung di dalam aplikasi:

| Modul Terpadu Baru | Sub-Modul yang Digabungkan (Sebelumnya Terpisah) | Manfaat Penggabungan |
| :--- | :--- | :--- |
| **Executive & Investment** | Executive Overview + Investment & Executive | Direksi melihat performa saat ini dan keputusan investasi masa depan dalam satu kokpit. |
| **Data Hub & Connectors** | Input Data + Econ Data & Sync + Data Foundation | Satu pintu masuk untuk input manual, impor CSV/JSON, sinkronisasi makro, dan cek kualitas data. |
| **Ontology & Knowledge Graph** | Ontology Graph + Economic Knowledge Graph | Tidak ada lagi 2 menu graph; relasi internal perusahaan dan peta ekonomi berada di satu layar. |
| **AI Analyst & Research** | AI Research & Ask + Research & Knowledge Library | Asisten tanya-jawab AI menyatu langsung dengan perpustakaan dokumen riset & sitasinya. |
| **Macro, Monetary & Trade** | Macro Overview + Monetary/CPI/FX + Commodity & Labor | Seluruh sinyal ekonomi makro, suku bunga, kurs, komoditas, dan tenaga kerja terbaca utuh. |
| **Industry, Regional & Spatial** | Industry & Regional + Demographic & Spatial | Analisis daya saing industri langsung tersambung ke peta wilayah, demografi, dan skor lokasi. |
| **Transmission & Impact** | Transmission Map + Business Impact & Market | Melihat jalur rambatan makro sekaligus dampak nyatanya ke margin, WACC, dan pasar. |
| **Simulation & Stress Lab** | Scenario Lab + Sensitivity Matrix + Econometrics + Synthetic Stress | Seluruh alat uji *what-if*, Monte Carlo, regresi statistik, dan stress-test dalam satu laboratorium. |
| **Governance, Rules & Audit** | Approvals (SoD) + Rules & Formula Suite + Audit Trail | Seluruh kontrol kepatuhan, persetujuan, uji formula, dan jejak audit tersentralisasi. |

---

## 2. Diagram Alur Berpikir Logis Aplikasi (Logical Thinking Flow)

Aplikasi ini tidak dirancang sebagai kumpulan halaman acak, melainkan mengikuti **5 langkah berpikir logis seorang pemimpin bisnis dan CFO**: *Amankan ruang kerja → Kumpulkan fakta valid → Kendalikan uang & operasional → Uji guncangan eksternal & simulasi → Ambil keputusan yang diaudit*.

### Diagram 1 — Master Alur Berpikir Logis End-to-End

```mermaid
flowchart TD
    A["TAHAP 1: Amankan & Siapkan\nGerbang PIN scrypt + Pengaturan & Design Tokens"] --> B["TAHAP 2: Kumpulkan Fakta Valid\nData Hub: Input Manual, Batch CSV/JSON, Konektor Makro & Lineage"]

    B --> C["TAHAP 3: Kendalikan Uang & Operasional\n9 Pusat Keuangan Inti (Domain 01 s.d. 09)"]
    B --> D["TAHAP 4: Baca Ekonomi & Uji Skenario\nMakro, Regional, Transmisi & Simulation Lab"]

    C --> E["Lapisan Sintesis & Penalaran\nOntology & Knowledge Graph + AI Analyst & Research"]
    D --> E

    E --> F["TAHAP 5: Keputusan Direksi & Tata Kelola\nExecutive Overview, Investment NPV/IRR & Approvals SoD"]
    F --> G["Audit Trail Permanen\nEvaluasi Hasil Aktual vs Ekspektasi"]
    G -. "Umpan Balik Kalibrasi Siklus Berikutnya" .-> B
```

### Diagram 2 — Alur Uang & Kendali Keuangan Perusahaan (Domain 01–09)

```mermaid
flowchart LR
    P["04. Procurement & PO\nPR -> PO -> GR -> 3-Way Match"] --> BUD["03. Budget Control\nCek Sisa Pagu & Komitmen"]
    BUD --> COST["02. Cost Intelligence\nABC Costing, Unit Cost & BEP"]
    P --> FA["05. Fixed Assets\nKapitalisasi & Depresiasi Multi-Book"]
    LSE["06. Lease PSAK 116\nLiabilitas Sewa & ROU Asset"] --> GL
    COST --> GL["01. General Ledger & P&L\nDouble-Entry, Neraca & Sankey P&L"]
    FA --> GL
    GL --> TRS["07. Treasury & Kas\nKas Bebas, Forecast & DSCR"]
    GL --> TAX["08. Tax Compliance ID\nPPN, PPh Badan 22% & Koreksi Fiskal"]
    TRS --> RSK["09. Enterprise Risk\nMatriks 5x5, KRI & Kontrol Internal"]
    TAX --> RSK
    RSK --> EXEC["Executive Net Profit\nLaba Bersih & Kesehatan Finansial"]
```

### Diagram 3 — Alur Pengambilan Keputusan Strategis (Dari Sinyal Makro ke Aksi Nyata)

```mermaid
sequenceDiagram
    participant Data as Data Hub & Konektor
    participant Econ as Economic & Simulation Lab
    participant AI as Knowledge Graph & AI Analyst
    participant CFO as Direksi / CFO
    participant Gov as Governance (SoD & Audit)

    Data->>Econ: Sinkronisasi data GL aktual + kurs USD/IDR & inflasi
    Econ->>Econ: Hitung transmisi biaya, Sensitivity Matrix & Monte Carlo
    Econ->>AI: Kirim bukti numerik terverifikasi & relasi dampak lintas entitas
    AI->>CFO: Sajikan ringkasan risiko, opsi strategis & proyeksi dampak P&L
    CFO->>Gov: Ajukan Keputusan & Action Plan (Evaluasi NPV/IRR)
    Gov->>Gov: Validasi Segregation of Duties (Anti Self-Approval)
    Gov-->>Data: Catat permanen di Audit Trail & perbarui target operasional
```

---

## 3. Penjelasan Lengkap 20 Modul & Sub-Modul (Mengalir & Mudah Dipahami)

### Pilar I · Executive & Intelligence Hub (Ruang Kendali Pemimpin)

#### 1. Executive & Investment
Inilah ruang komando utama tempat Anda melihat kesehatan seluruh perusahaan dalam sekali pandang, tanpa harus tenggelam dalam ribuan baris transaksi.
- **Executive Overview**: Menampilkan 6 KPI kunci (Pendapatan, Laba Bersih, Kas Bebas, Utilisasi Budget, Risiko Tinggi, Otorisasi), alur rantai nilai bisnis 7 tahap yang bisa diklik, diagram **Sankey P&L Flow**, **Financial Health Radar**, **P&L Waterfall**, temuan lintas domain, serta simulator *what-if* cepat.
- **Investment & Capital**: Membantu direksi menimbang rencana belanja modal besar secara objektif menggunakan kalkulasi NPV, IRR, Payback Period, dan WACC agar dana selalu mengalir ke proyek paling bernilai.

#### 2. Data Hub & Connectors
Keputusan yang tajam selalu lahir dari data yang bersih. Semua gerbang masuk data kini berada di satu tempat agar tim Anda tidak pernah bingung harus mengunggah data di mana.
- **Input & Import Batch**: Masukkan entitas baru, jurnal, anggaran, aset, atau unggah ratusan transaksi sekaligus via CSV/JSON dengan validasi otomatis.
- **Konektor Ekonomi & Sync**: Tarik data resmi dari World Bank, ECB Frankfurter (kurs), hingga BPS secara aman dan terproteksi.
- **Data Foundation & Lineage**: Pantau kesehatan tiap sumber data dan lindungi sistem dari input ganda lewat kunci *idempotency*.

#### 3. Ontology & Knowledge Graph
Angka saja sering kali belum bercerita *mengapa* sesuatu terjadi. Modul ini mengubah data menjadi peta hubungan yang hidup.
- **Enterprise Ontology Graph**: Lacak benang merah internal—misalnya bagaimana satu mesin yang sering *downtime* memengaruhi biaya perbaikan, pagu anggaran, hingga skor risiko entitas.
- **Economic Knowledge Graph**: Peta jejaring pengetahuan makro lintas 8 domain ekonomi untuk melihat keterkaitan antar komoditas, kebijakan, dan sektor usaha dari waktu ke waktu.

#### 4. AI Analyst & Research
Bayangkan memiliki tim analis keuangan dan peneliti ekonomi yang bekerja 24 jam, namun dilarang mengarang angka—semua jawabannya terikat ketat pada database SQLite perusahaan Anda.
- **AI Executive & Copilot**: Ajukan pertanyaan bisnis atau makro dalam bahasa sehari-hari; sistem menyusun analisis terstruktur lengkap dengan sitasi angka aktual.
- **Research & Knowledge Library**: Perpustakaan riset tempat Anda mengunggah PDF/DOCX/XLSX, mengekstrak tabel serta klaim penting otomatis, membandingkan studi, dan mengekspor laporan siap rapat.

---

### Pilar II · Finance & Operations (9 Pusat Kendali Inti · Domain 01–09)

Sembilan modul ini adalah tulang punggung keuangan harian perusahaan, disusun berurutan mengikuti siklus akuntansi dan operasi bisnis nyata:

5. **01. General Ledger & P&L**: Jantung pencatatan akuntansi *double-entry* (Debit = Kredit) dengan kunci periode (*Period Lock*) agar buku yang sudah ditutup tidak berubah diam-diam. Dilengkapi Neraca Saldo *sticky-header*, Sankey P&L, Donut Struktur Modal, Subledger AP/AR, dan checklist *closing*.
6. **02. Cost Intelligence**: Mengungkap biaya sebenarnya di balik setiap produk atau layanan melalui *Activity-Based Costing* (ABC), struktur biaya per unit, kontribusi margin, hingga titik impas (*Break-Even Point*).
7. **03. Budget Control**: Menjaga disiplin belanja perusahaan sebelum uang telanjur keluar. Memantau pagu OPEX/CAPEX/COGS, mengikat komitmen sejak PO diterbitkan, dan menghitung perkiraan belanja akhir tahun (*Estimate at Completion*).
8. **04. Procurement & PO**: Mengamankan proses belanja dari *Purchase Requisition* hingga *Purchase Order* dan *Goods Receipt*, lengkap dengan **3-Way Invoice Match** yang otomatis membunyikan alarm bila harga tagihan menyimpang lebih dari 5%.
9. **05. Fixed Assets**: Mencatat seluruh mesin, kendaraan, dan properti dalam dua buku sekaligus—buku komersial (PSAK) dan buku fiskal—terhubung dengan catatan perawatan (*maintenance*) dan jam henti operasi (*downtime*).
10. **06. Lease PSAK 116**: Menghilangkan kerumitan perhitungan sewa jangka panjang sesuai standar PSAK 116 / IFRS 16, mulai dari suku bunga IBR hingga jadwal amortisasi Liabilitas Sewa dan Aset Hak Guna (*ROU Asset*).
11. **07. Treasury & Kas**: Memastikan napas likuiditas perusahaan selalu panjang. Memantau saldo seluruh rekening multi-mata uang, memisahkan kas bebas dari kas yang dibatasi, memproyeksikan arus kas, serta mengawasi batas rasio utang (*DSCR Covenant*).
12. **08. Tax Compliance (ID)**: Dirancang khusus untuk regulasi pajak Indonesia—mulai dari tarif PPN efektif, PPh Badan 22%, SPT Masa, hingga jembatan rekonsiliasi fiskal (koreksi permanen & temporer) yang siap diperiksa.
13. **09. Enterprise Risk**: Radar peringatan dini bagi manajemen melalui peta panas risiko 5×5, indikator risiko kunci (*KRI*), efektivitas kontrol internal, dan rencana mitigasi yang terhubung ke objek bisnis nyata.

---

### Pilar III · Economic & Simulation Suite (Membaca Masa Depan & Menguji Ketahanan)

14. **Macro, Monetary & Trade**: Satu jendela untuk memahami cuaca ekonomi di luar perusahaan.
    - *Macro Overview*: Tren pertumbuhan PDB, siklus bisnis, dan *watchlist* indikator utama.
    - *Monetary, CPI & FX*: Inflasi, suku bunga riil (persamaan Fisher), dan pergerakan nilai tukar.
    - *Commodity & Labor*: Dinamika 6 komoditas kunci, perdagangan, dan produktivitas biaya tenaga kerja (ULC).
15. **Industry, Regional & Spatial**: Membantu perusahaan menentukan *sektor mana yang tumbuh* dan *daerah mana yang tepat untuk ekspansi*.
    - *Industry & Regional*: Profil 20 sektor industri Indonesia beserta data pertumbuhan wilayah provinsi/kota berbasis kode BPS.
    - *Demographic & Spatial*: Analisis demografi, konsentrasi industri (*Location Quotient*), *Shift-Share*, ketimpangan Gini, dan skor kecocokan lokasi.
16. **Transmission & Impact**: Menjawab pertanyaan paling krusial: *"Kalau suku bunga atau kurs berubah hari ini, seberapa besar dampaknya ke laba kita bulan depan?"*
    - *Macro Transmission Map*: Peta jalur transmisi lintas 14 sektor dengan memperhitungkan jeda waktu dampak (T+0 hingga T+12 bulan).
    - *Business Impact & Market*: Menghitung efek langsung terhadap biaya modal (WACC), eskalasi ke keputusan direksi, dan arsip laporan dampak pasar.
17. **Simulation & Stress Lab**: Ruang uji coba aman tanpa pernah mengotori data pembukuan asli.
    - *Scenario Lab*: Bangun skenario optimistis, dasar, hingga krisis ekstrem dengan simulasi Monte Carlo multi-periode.
    - *Sensitivity Matrix*: Matriks 2D yang menunjukkan titik rapuh profitabilitas saat dua variabel berubah bersamaan.
    - *Econometrics & Forecast*: Regresi OLS, korelasi Pearson, peramalan Holt/ARIMA, dan volatilitas GARCH.
    - *Synthetic Stress Lab*: Generator data uji skala besar yang terisolasi untuk mengetes daya tahan sistem dan simulasi beban tinggi.

---

### Pilar IV · Governance, Flow & System (Disiplin, Kejelasan & Keamanan)

18. **Logical Flow & Blueprint**: Peta panduan hidup bagi seluruh tim—menyajikan **Diagram Alur Berpikir Logis** interaktif 5 tahap, arsitektur berlapis *Ontology-First*, serta 8 diagram alur proses standar (P2P, R2R, Budget, Asset, Lease, dan lainnya).
19. **Governance, Rules & Audit**: Penjaga integritas agar bisnis berjalan akuntabel tanpa celah manipulasi.
    - *Approvals (SoD)*: Antrian otorisasi dengan aturan *Segregation of Duties*—pengaju tidak dapat menyetujui permintaannya sendiri.
    - *Rules & Formula Suite*: Daftar aturan bisnis aktif sekaligus tombol uji otomatis yang membuktikan seluruh rumus keuangan & pajak akurat 100%.
    - *Audit Trail*: Buku catatan permanen (*append-only*) yang merekam setiap jurnal, otorisasi, perubahan PIN, hingga aktivitas masuk sistem.
20. **Pengaturan, PIN & Design Tokens**: Kendali penuh di tangan pemilik aplikasi—atur aktif/nonaktif kunci PIN login, ganti PIN 4–8 digit, atur *auto-lock idle timeout*, kustomisasi nama instansi, uji langsung **Design Tokens & Mode Kerapatan** (*Compact / Normal / Spacious*), serta pantau database SQLite dan proses desktop `.exe`.
