import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GitBranch,
  Layers,
  Search,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { CenterId } from '../../types/eios';
import { Panel, StatusLabel } from '../ui/SharedPrimitives';

interface SubModuleInfo {
  name: string;
  target: CenterId;
  story: string;
}

interface UnifiedModuleInfo {
  number: string;
  pillar: 'Pilar I · Executive & Intelligence' | 'Pilar II · Finance & Operations (01–09)' | 'Pilar III · Economic & Simulation' | 'Pilar IV · Governance & System';
  title: string;
  headline: string;
  persuasivePitch: string;
  target: CenterId;
  mergedFrom?: string;
  subModules: SubModuleInfo[];
}

const UNIFIED_MODULES: UnifiedModuleInfo[] = [
  // PILAR I
  {
    number: '01',
    pillar: 'Pilar I · Executive & Intelligence',
    title: 'Executive & Investment',
    headline: 'Satu kokpit jernih untuk membaca kesehatan hari ini dan memutuskan investasi besok.',
    persuasivePitch:
      'Direksi tidak perlu lagi membuka sepuluh file berbeda untuk tahu apakah perusahaan benar-benar sehat. Modul ini menyatukan ringkasan laba rugi, kas bebas, risiko tertinggi, hingga kelayakan proyek modal baru agar setiap keputusan strategis berpijak pada bukti aktual.',
    target: 'executive',
    mergedFrom: 'Gabungan 2 modul: Executive Overview + Investment & Executive',
    subModules: [
      {
        name: 'Executive Overview',
        target: 'executive',
        story: 'Menampilkan 6 KPI utama, alur rantai nilai 7 tahap, Sankey P&L Flow, Executive Health Radar, P&L Waterfall, dan simulator what-if cepat.',
      },
      {
        name: 'Investment & Capital',
        target: 'econ-investment-executive',
        story: 'Menguji rencana investasi modal (CAPEX) secara objektif lewat perhitungan NPV, IRR, Payback Period, dan biaya modal (WACC).',
      },
    ],
  },
  {
    number: '02',
    pillar: 'Pilar I · Executive & Intelligence',
    title: 'Data Hub & Connectors',
    headline: 'Satu pintu masuk untuk seluruh data perusahaan dan indikator ekonomi—bebas input ganda.',
    persuasivePitch:
      'Masalah paling mahal di sistem keuangan adalah data yang masuk berulang-ulang dan tidak sinkron. Data Hub menggabungkan formulir input transaksi, unggah batch CSV/JSON, penarikan data makro otomatis, dan pengawasan kualitas batch dalam satu meja kerja rapi.',
    target: 'data-input',
    mergedFrom: 'Gabungan 3 modul: Input Data + Econ Data & Sync + Data Foundation',
    subModules: [
      {
        name: 'Input & Import Batch',
        target: 'data-input',
        story: 'Tambah entitas hukum, jurnal, anggaran, aset, atau unggah ratusan transaksi sekaligus dari CSV/JSON yang langsung tervalidasi.',
      },
      {
        name: 'Konektor Ekonomi & Sync',
        target: 'econ-connectors',
        story: 'Tarik kurs mata uang dan data makro resmi (World Bank, ECB Frankfurter, BPS) secara otomatis dengan proteksi keamanan SSRF.',
      },
      {
        name: 'Data Foundation & Lineage',
        target: 'data-foundation',
        story: 'Pantau kualitas sumber data, cegah duplikasi transaksi lewat kunci idempotency, dan telusuri asal-usul transformasi data.',
      },
    ],
  },
  {
    number: '03',
    pillar: 'Pilar I · Executive & Intelligence',
    title: 'Ontology & Knowledge Graph',
    headline: 'Mengubah deretan tabel dingin menjadi peta hubungan sebab-akibat yang hidup.',
    persuasivePitch:
      'Ketika biaya membengkak atau proyek terlambat, angka tabel saja sering tidak menjawab “kenapa?”. Peta graf ini menyingkap benang merah tersembunyi—dari pemasok, mesin, anggaran, sampai kebijakan ekonomi makro—dalam satu layar terpadu.',
    target: 'graph',
    mergedFrom: 'Gabungan 2 modul: Enterprise Ontology Graph + Economic Knowledge Graph',
    subModules: [
      {
        name: 'Enterprise Ontology Graph',
        target: 'graph',
        story: 'Telusuri relasi multi-hop antar entitas, PO, aset, risiko, dan keputusan eksekutif di dalam grup perusahaan.',
      },
      {
        name: 'Economic Knowledge Graph',
        target: 'econ-ontology-graph',
        story: 'Eksplorasi jejaring pengetahuan makro lintas 8 domain ekonomi, sentralitas PageRank, dan perbandingan snapshot antar waktu.',
      },
    ],
  },
  {
    number: '04',
    pillar: 'Pilar I · Executive & Intelligence',
    title: 'AI Analyst & Research',
    headline: 'Analis cerdas berbasis data aktual perusahaan yang menyatu dengan perpustakaan riset Anda.',
    persuasivePitch:
      'Bayangkan bertanya langsung seperti berbicara dengan analis senior dan langsung mendapat jawaban berbasis buku besar SQLite—tanpa risiko angka karangan—sekaligus menyimpan dan mengekstrak seluruh dokumen riset PDF/DOCX/XLSX di tempat yang sama.',
    target: 'ai-analyst',
    mergedFrom: 'Gabungan 2 modul: AI Research & Ask + Research & Knowledge Library',
    subModules: [
      {
        name: 'AI Executive & Copilot',
        target: 'ai-analyst',
        story: 'Tanya jawab analitik lintas 9 domain operasional & ekonomi dengan sitasi bukti numerik yang terikat ketat ke database.',
      },
      {
        name: 'Research & Knowledge Library',
        target: 'econ-research-center',
        story: 'Unggah dokumen riset, ekstrak tabel & temuan kunci otomatis, bandingkan studi literatur, dan ekspor laporan siap presentasi.',
      },
    ],
  },

  // PILAR II (01-09)
  {
    number: '05',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '01. General Ledger & P&L',
    headline: 'Jantung pembukuan double-entry yang disiplin, seimbang, dan siap diaudit kapan saja.',
    persuasivePitch:
      'Setiap rupiah pendapatan dan biaya bermuara di sini. Dengan validasi Debit = Kredit dan Period Lock agar periode yang sudah tutup tidak bisa diubah diam-diam, laporan Laba Rugi dan Neraca Anda selalu konsisten.',
    target: 'financial',
    subModules: [
      { name: 'Neraca Saldo, Sankey P&L & Struktur Modal', target: 'financial', story: 'Trial Balance sticky-header, diagram aliran pendapatan ke laba bersih, dan komposisi Aset/Liabilitas/Ekuitas.' },
      { name: 'Jurnal Umum, Subledger AP/AR & Closing', target: 'financial', story: 'Posting jurnal bervalidasi, pantauan tagihan piutang/utang, dan checklist tutup buku bulanan.' },
    ],
  },
  {
    number: '06',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '02. Cost Intelligence',
    headline: 'Tahu persis biaya riil di balik setiap produk agar margin tidak bocor halus.',
    persuasivePitch:
      'Banyak bisnis terlihat ramai penjualan namun tipis di laba bersih karena alokasi overhead kabur. Modul ini membedah Activity-Based Costing (ABC), biaya per unit, dan titik impas (BEP) secara transparan.',
    target: 'cost',
    subModules: [
      { name: 'ABC Cost Drivers & Product Costing', target: 'cost', story: 'Hitung tarif aktivitas overhead, varians biaya standar vs aktual, kontribusi margin, dan target BEP.' },
    ],
  },
  {
    number: '07',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '03. Budget Control',
    headline: 'Rem pengaman belanja yang bekerja sebelum dana perusahaan terlanjur keluar.',
    persuasivePitch:
      'Anggaran seharusnya bukan sekadar angka di akhir tahun. Modul ini langsung mengikat komitmen sejak PR/PO diajukan, menampilkan sisa pagu real-time, dan memproyeksikan total belanja akhir periode (EAC).',
    target: 'budget',
    subModules: [
      { name: 'Pagu OPEX/CAPEX, Commitment & BvA', target: 'budget', story: 'Pantau realisasi vs komitmen vs pagu disetujui per Cost Center untuk mencegah pembengkakan biaya.' },
    ],
  },
  {
    number: '08',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '04. Procurement & PO',
    headline: 'Belanja lebih transparan dengan pagar 3-Way Match otomatis.',
    persuasivePitch:
      'Menghubungkan permintaan beli (PR), Purchase Order (PO), penerimaan barang (GR), dan tagihan pemasok. Begitu harga faktur meleset lebih dari 5% dari PO, sistem otomatis menandai peringatan.',
    target: 'procurement',
    subModules: [
      { name: 'Supplier Risk, PR → PO & 3-Way Match', target: 'procurement', story: 'Evaluasi ketepatan kirim (OTD) pemasok, konsentrasi belanja, dan pencocokan 3 arah sebelum pembayaran.' },
    ],
  },
  {
    number: '09',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '05. Fixed Assets',
    headline: 'Pantau umur, nilai buku ganda, dan kesehatan operasional seluruh aset fisik Anda.',
    persuasivePitch:
      'Mesin dan aset bernilai miliaran perlu pengawasan finansial sekaligus teknis. Modul ini memisahkan buku depresiasi komersial (PSAK) dan buku pajak, sambil mencatat biaya perbaikan dan jam downtime.',
    target: 'fixed-assets',
    subModules: [
      { name: 'Multi-Book Depreciation & Maintenance', target: 'fixed-assets', story: 'Jadwal penyusutan akuntansi vs fiskal, QR tag aset, serta catatan Work Order perawatan preventif/korektif.' },
    ],
  },
  {
    number: '10',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '06. Lease PSAK 116',
    headline: 'Hitung kontrak sewa jangka panjang sesuai standar PSAK 116 tanpa rumus Excel rumit.',
    persuasivePitch:
      'Kontrak sewa gedung, gudang, atau armada wajib diakui sebagai Aset Hak Guna (ROU Asset) dan Liabilitas Sewa. Mesin deterministik kami menghitung nilai kini (PV), bunga IBR, dan amortisasi otomatis.',
    target: 'leases',
    subModules: [
      { name: 'PSAK 116 Present Value & Schedule', target: 'leases', story: 'Kalkulasi liabilitas sewa awal, ROU asset, jadwal pembayaran berkala, dan dampak bunga sewa ke P&L.' },
    ],
  },
  {
    number: '11',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '07. Treasury & Kas',
    headline: 'Jaga napas likuiditas dan kepatuhan kredit agar operasional tidak pernah tersendat.',
    persuasivePitch:
      'Laba tinggi tidak ada artinya jika kas kosong saat jatuh tempo. Treasury memetakan saldo rekening multi-valas, memisahkan kas bebas vs terbatas, proyeksi arus kas, dan rasio DSCR fasilitas pinjaman.',
    target: 'treasury',
    subModules: [
      { name: 'Bank Accounts, Cash Forecast & Debt DSCR', target: 'treasury', story: 'Pantau kas bebas konsolidasi, proyeksi inflow/outflow kas, dan ambang covenant kredit bank.' },
    ],
  },
  {
    number: '12',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '08. Tax Compliance (ID)',
    headline: 'Kepatuhan pajak Indonesia yang rapi, terrekonsiliasi ke Buku Besar, dan siap periksa.',
    persuasivePitch:
      'Dibangun mengikuti regulasi Indonesia (PPN efektif 11%/12% PMK 131, PPh Badan 22%, PPh 23/4(2)). Menjembatani laba akuntansi ke laba fiskal melalui koreksi permanen dan temporer secara jelas.',
    target: 'tax',
    subModules: [
      { name: 'Tax Rules, SPT Masa & Rekonsiliasi Fiskal', target: 'tax', story: 'Registri tarif pajak aktif, pelacakan status SPT, dan rekonsiliasi fiskal otomatis terhubung GL.' },
    ],
  },
  {
    number: '13',
    pillar: 'Pilar II · Finance & Operations (01–09)',
    title: '09. Enterprise Risk',
    headline: 'Radar peringatan dini sebelum potensi masalah berubah menjadi kerugian nyata.',
    persuasivePitch:
      'Memetakan setiap risiko operasional, keuangan, dan kepatuhan ke dalam matriks 5×5 lengkap dengan indikator KRI, efektivitas kontrol internal, dan penanggung jawab mitigasinya.',
    target: 'risk',
    subModules: [
      { name: 'Risk Matrix 5×5, KRI & Internal Controls', target: 'risk', story: 'Skoring risiko inheren vs residual, pengujian efektivitas kontrol, dan tautan ke objek bisnis terkait.' },
    ],
  },

  // PILAR III
  {
    number: '14',
    pillar: 'Pilar III · Economic & Simulation',
    title: 'Macro, Monetary & Trade',
    headline: 'Membaca cuaca ekonomi makro, suku bunga, kurs, dan komoditas dalam satu layar.',
    persuasivePitch:
      'Keputusan harga, stok, dan pembiayaan selalu dipengaruhi kondisi luar. Tiga sub-modul ekonomi inti digabung di sini agar Anda menangkap arah PDB, inflasi, kurs FX, dan harga komoditas tanpa berpindah-pindah menu.',
    target: 'econ-overview',
    mergedFrom: 'Gabungan 3 modul: Macro Overview + Monetary/CPI/FX + Commodity & Labor',
    subModules: [
      { name: 'Macro Overview', target: 'econ-overview', story: 'Ringkasan siklus ekonomi, pertumbuhan PDB, watchlist indikator kunci, dan peringatan perubahan tren.' },
      { name: 'Monetary, CPI & FX', target: 'econ-monetary-fx', story: 'Inflasi, suku bunga riil Fisher, volatilitas nilai tukar USD/IDR, dan dinamika moneter.' },
      { name: 'Commodity & Labor', target: 'econ-commodity-trade', story: 'Profil 6 komoditas utama, neraca perdagangan, produktivitas tenaga kerja, dan Unit Labor Cost.' },
    ],
  },
  {
    number: '15',
    pillar: 'Pilar III · Economic & Simulation',
    title: 'Industry, Regional & Spatial',
    headline: 'Kenali sektor yang sedang melaju dan wilayah terbaik untuk ekspansi usaha.',
    persuasivePitch:
      'Menggabungkan analisis sektoral dengan intelijen demografi & wilayah berbasis kode BPS. Cocok untuk menyusun strategi penetrasi pasar daerah dan menilai daya beli konsumen lokal.',
    target: 'econ-industry-regional',
    mergedFrom: 'Gabungan 2 modul: Industry & Regional + Demographic & Spatial',
    subModules: [
      { name: 'Industry & Regional', target: 'econ-industry-regional', story: 'Performa 20 sektor industri nasional serta data ekonomi provinsi dan kota berbasis kode BPS.' },
      { name: 'Demographic & Spatial', target: 'econ-demographic-regional', story: 'Struktur populasi, Location Quotient (LQ), analisis Shift-Share, Gini rasio, dan skor lokasi.' },
    ],
  },
  {
    number: '16',
    pillar: 'Pilar III · Economic & Simulation',
    title: 'Transmission & Impact',
    headline: 'Menghubungkan guncangan ekonomi luar langsung ke margin dan kas perusahaan Anda.',
    persuasivePitch:
      'Tahu inflasi naik saja belum cukup—Anda perlu tahu *berapa rupiah* dampaknya pada HPP, bunga utang, dan laba bersih dalam 3 hingga 12 bulan ke depan. Modul ini memetakan jalur rambatannya secara presisi.',
    target: 'econ-transmission-map',
    mergedFrom: 'Gabungan 2 modul: Macro Transmission Map + Business Impact & Market',
    subModules: [
      { name: 'Macro Transmission Map', target: 'econ-transmission-map', story: 'Graf jalur transmisi kausal 14 industri lengkap dengan elastisitas dan jeda waktu (T+0 s.d. T+12M).' },
      { name: 'Business Impact & Market', target: 'econ-impact-market', story: 'Jembatan dampak makro ke WACC/biaya modal, eskalasi ke keputusan direksi, dan arsip laporan pasar.' },
    ],
  },
  {
    number: '17',
    pillar: 'Pilar III · Economic & Simulation',
    title: 'Simulation & Stress Lab',
    headline: 'Uji ketahanan bisnis menghadapi krisis maupun ekspansi tanpa menyentuh data asli.',
    persuasivePitch:
      'Seluruh mesin eksperimen—skenario Monte Carlo, matriks sensitivitas 2D, peramalan statistik, dan generator stress-test volume tinggi—kini menyatu dalam satu laboratorium terisolasi yang aman.',
    target: 'econ-scenario-lab',
    mergedFrom: 'Gabungan 4 modul: Scenario Lab + Sensitivity Matrix + Econometrics + Synthetic Stress',
    subModules: [
      { name: 'Scenario Lab', target: 'econ-scenario-lab', story: 'Bandingkan skenario Base, Upside, Downside, hingga Shock menggunakan simulasi Monte Carlo multi-periode.' },
      { name: 'Sensitivity Matrix', target: 'econ-sensitivity-matrix', story: 'Peta panas 2D yang menunjukkan batas aman profitabilitas saat dua variabel berubah serentak.' },
      { name: 'Econometrics & Forecast', target: 'econ-lab-sim', story: 'Regresi OLS berganda, korelasi Pearson, peramalan Holt/ARIMA dengan pita keyakinan, dan volatilitas GARCH.' },
      { name: 'Synthetic Stress Lab', target: 'synthetic-data', story: 'Bangkitkan dataset uji skala besar secara terisolasi untuk menguji kecepatan dan ketahanan sistem.' },
    ],
  },

  // PILAR IV
  {
    number: '18',
    pillar: 'Pilar IV · Governance & System',
    title: 'Logical Flow & Blueprint',
    headline: 'Peta besar yang menyatukan cara berpikir seluruh tim dari hulu ke hilir.',
    persuasivePitch:
      'Halaman yang sedang Anda buka ini menjadi kompas bersama bagi manajemen, keuangan, dan analis—menjelaskan alur logis aplikasi dalam diagram visual, panduan 20 modul, dan 8 alur kerja lintas domain.',
    target: 'blueprint',
    subModules: [
      { name: 'Diagram Alur Berpikir Logis', target: 'blueprint', story: '3 diagram interaktif: Master Logical Flow, Alur Uang 01–09, dan Sequence Pengambilan Keputusan.' },
      { name: 'Panduan Modul, Arsitektur & 8 Workflows', target: 'blueprint', story: 'Penjelasan persuasif 20 modul, peta penggabungan modul ganda, arsitektur ontologi, dan 8 SOP visual.' },
    ],
  },
  {
    number: '19',
    pillar: 'Pilar IV · Governance & System',
    title: 'Governance, Rules & Audit',
    headline: 'Integritas tanpa kompromi lewat pemisahan tugas (SoD), formula teruji, dan audit permanen.',
    persuasivePitch:
      'Sistem bisnis hebat harus bisa dipercaya auditor maupun pemilik. Modul ini mencegah persetujuan oleh pengaju sendiri (anti self-approval), menguji akurasi rumus secara live, dan merekam setiap jejak perubahan.',
    target: 'workflows',
    mergedFrom: 'Gabungan 3 modul: Approvals (SoD) + Rules & Formula Suite + Audit Trail',
    subModules: [
      { name: 'Approvals (SoD)', target: 'workflows', story: 'Antrian persetujuan transaksi & keputusan strategis lintas domain dengan aturan Segregation of Duties.' },
      { name: 'Rules & Formula Suite', target: 'calculations', story: 'Registri aturan bisnis aktif serta uji otomatis Expected vs Actual seluruh formula keuangan dan pajak.' },
      { name: 'Audit Trail (Immutable)', target: 'audit', story: 'Catatan kronologis append-only untuk setiap jurnal, perubahan anggaran, otorisasi, dan aktivitas login PIN.' },
    ],
  },
  {
    number: '20',
    pillar: 'Pilar IV · Governance & System',
    title: 'Pengaturan, PIN & Tokens',
    headline: 'Kendali penuh atas keamanan akses, tampilan visual, dan runtime aplikasi desktop Anda.',
    persuasivePitch:
      'Atur kunci PIN login (enkripsi scrypt), batas percobaan gagal, dan auto-lock otomatis. Anda juga dapat mengganti nama instansi, memilih tema Carbon Vault/Alabaster Paper, mengatur kerapatan layar, hingga mematikan server `.exe` secara aman.',
    target: 'settings',
    subModules: [
      { name: 'Keamanan PIN & Preferensi', target: 'settings', story: 'Aktif/nonaktifkan kunci PIN, ubah PIN 4–8 digit, atur idle timeout, dan identitas layar login.' },
      { name: 'Design Tokens & Runtime Desktop', target: 'settings', story: 'Inspektor Design Tokens resmi, pengalih kerapatan Compact/Normal/Spacious, status SQLite, dan kontrol `.exe`.' },
    ],
  },
];

const MERGED_SUMMARY = [
  { unified: 'Executive & Investment', mergedFrom: 'Executive Overview + Investment & Executive', count: '2 → 1', target: 'executive' as CenterId },
  { unified: 'Data Hub & Connectors', mergedFrom: 'Input Data + Econ Data & Sync + Data Foundation', count: '3 → 1', target: 'data-input' as CenterId },
  { unified: 'Ontology & Knowledge Graph', mergedFrom: 'Ontology Graph + Economic Knowledge Graph', count: '2 → 1', target: 'graph' as CenterId },
  { unified: 'AI Analyst & Research', mergedFrom: 'AI Research & Ask + Research & Knowledge Library', count: '2 → 1', target: 'ai-analyst' as CenterId },
  { unified: 'Macro, Monetary & Trade', mergedFrom: 'Macro Overview + Monetary/CPI/FX + Commodity & Labor', count: '3 → 1', target: 'econ-overview' as CenterId },
  { unified: 'Industry, Regional & Spatial', mergedFrom: 'Industry & Regional + Demographic & Spatial', count: '2 → 1', target: 'econ-industry-regional' as CenterId },
  { unified: 'Transmission & Impact', mergedFrom: 'Transmission Map + Business Impact & Market', count: '2 → 1', target: 'econ-transmission-map' as CenterId },
  { unified: 'Simulation & Stress Lab', mergedFrom: 'Scenario Lab + Sensitivity Matrix + Econometrics + Synthetic Stress', count: '4 → 1', target: 'econ-scenario-lab' as CenterId },
  { unified: 'Governance, Rules & Audit', mergedFrom: 'Approvals (SoD) + Rules & Calc + Audit Trail', count: '3 → 1', target: 'workflows' as CenterId },
];

export function LogicalFlowDiagramView({ onNavigate }: { onNavigate: (center: CenterId) => void }) {
  const [innerView, setInnerView] = useState<'diagrams' | 'guide' | 'consolidation'>('diagrams');
  const [diagramMode, setDiagramMode] = useState<'master' | 'money' | 'decision'>('master');
  const [pillarFilter, setPillarFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredModules = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return UNIFIED_MODULES.filter((m) => {
      if (pillarFilter !== 'ALL' && m.pillar !== pillarFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.headline.toLowerCase().includes(q) ||
        m.persuasivePitch.toLowerCase().includes(q) ||
        m.subModules.some((s) => s.name.toLowerCase().includes(q) || s.story.toLowerCase().includes(q))
      );
    });
  }, [pillarFilter, searchTerm]);

  return (
    <div className="space-y-4">
      {/* Persuasive Executive Intro + Sub-view Switcher */}
      <div
        className="rounded-xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--surface-card)',
          borderColor: 'var(--border-default)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.06em]" style={{ color: 'var(--brand-gold)' }}>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Satu Alur Berpikir Logis · 34 Menu Diringkas Menjadi 20 Modul Tanpa Duplikasi</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Bagaimana Seluruh Isi Aplikasi EIOS Saling Terhubung?
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              EIOS dirancang mengikuti cara berpikir alami seorang pemimpin bisnis dan CFO: <strong>amankan akses</strong>, <strong>kumpulkan fakta valid di satu pintu</strong>, <strong>kendalikan aliran uang di 9 pusat keuangan</strong>, <strong>uji ketahanan terhadap ekonomi luar</strong>, lalu <strong>ambil keputusan strategis yang terverifikasi dan diaudit</strong>.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Tampilan Logical Flow dan Panduan Modul"
            className="inline-flex flex-wrap gap-1 p-1 rounded-lg border shrink-0"
            style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-hairline)' }}
          >
            {[
              { id: 'diagrams', label: '3 Diagram Logical Flow', icon: GitBranch },
              { id: 'guide', label: 'Panduan 20 Modul & Sub-Modul', icon: BookOpen },
              { id: 'consolidation', label: 'Peta Anti-Duplikasi (34→20)', icon: Layers },
            ].map((item) => {
              const Icon = item.icon;
              const active = innerView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setInnerView(item.id as any)}
                  className="eios-focus inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--brand-primary)' : 'transparent',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* VIEW 1: 3 INTERACTIVE VISUAL LOGICAL THINKING DIAGRAMS */}
      {innerView === 'diagrams' && (
        <Panel
          title="Diagram Visual Alur Berpikir Logis Aplikasi"
          subtitle="Pilih jenis diagram di kanan, lalu klik kotak modul mana pun pada diagram untuk langsung melompat ke fiturnya"
          rightSlot={
            <div
              role="tablist"
              aria-label="Pilih Diagram Alur"
              className="inline-flex flex-wrap gap-1 p-0.5 rounded-md border"
              style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-default)' }}
            >
              {[
                { id: 'master', label: '1. Master Logical Flow' },
                { id: 'money', label: '2. Alur Uang (01–09)' },
                { id: 'decision', label: '3. Alur Keputusan & AI' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  role="tab"
                  aria-selected={diagramMode === d.id}
                  onClick={() => setDiagramMode(d.id as any)}
                  className="eios-focus px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: diagramMode === d.id ? 'var(--brand-primary)' : 'transparent',
                    color: diagramMode === d.id ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {d.label}
                </button>
              ))}
            </div>
          }
        >
          {/* DIAGRAM 1: MASTER LOGICAL THINKING FLOW (Interactive SVG Flowchart) */}
          {diagramMode === 'master' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>Diagram 1 — Master Logical Thinking Flow:</strong> Memperlihatkan alur berpikir lengkap aplikasi dari pintu keamanan PIN hingga umpan balik audit yang menyempurnakan siklus berikutnya.
              </p>
              <div
                className="overflow-x-auto rounded-xl border p-3"
                style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-hairline)' }}
              >
                <svg
                  viewBox="0 0 1040 430"
                  className="w-full min-w-[780px] h-auto"
                  role="img"
                  aria-label="Diagram Master Alur Berpikir Logis Aplikasi EIOS"
                >
                  <defs>
                    <marker id="arrow-cobalt" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#3B82F6" />
                    </marker>
                    <marker id="arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#C8922A" />
                    </marker>
                  </defs>

                  {/* Connectors */}
                  <line x1="210" y1="68" x2="262" y2="68" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  {/* Split from Data Hub to Finance & Economic */}
                  <path d="M 470 68 L 510 68 L 510 56 L 548 56" fill="none" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  <path d="M 470 68 L 510 68 L 510 176 L 548 176" fill="none" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  {/* Merge Finance & Economic into Synthesis */}
                  <path d="M 790 56 L 824 56 L 824 116 L 852 116" fill="none" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  <path d="M 790 176 L 824 176 L 824 116 L 852 116" fill="none" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  {/* Synthesis down to Decision */}
                  <line x1="940" y1="170" x2="940" y2="246" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  {/* Decision left to Governance & Audit */}
                  <line x1="850" y1="298" x2="600" y2="298" stroke="#3B82F6" strokeWidth="2" markerEnd="url(#arrow-cobalt)" />
                  {/* Feedback loop cleanly routed from Stage 06 left edge up into Stage 02 bottom */}
                  <path
                    d="M 362 298 L 312 298 L 312 122"
                    fill="none"
                    stroke="#C8922A"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                    markerEnd="url(#arrow-gold)"
                  />
                  <text x="164" y="206" textAnchor="middle" fill="#C8922A" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                    UMPAN BALIK KALIBRASI
                  </text>
                  <text x="164" y="222" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontFamily="DM Sans, sans-serif">
                    Evaluasi hasil aktual → siklus data berikutnya
                  </text>

                  {/* Node 1: Security & Settings */}
                  <g onClick={() => onNavigate('settings')} className="cursor-pointer">
                    <rect x="20" y="22" width="190" height="92" rx="10" fill="var(--surface-card)" stroke="#C8922A" strokeWidth="1.8" />
                    <text x="34" y="44" fill="#C8922A" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 01 · GERBANG</text>
                    <text x="34" y="64" fill="var(--text-primary)" fontSize="13" fontWeight="700">PIN &amp; Pengaturan</text>
                    <text x="34" y="82" fill="var(--text-muted)" fontSize="10.5">Kunci PIN scrypt, tema,</text>
                    <text x="34" y="97" fill="var(--text-muted)" fontSize="10.5">density &amp; profil entitas</text>
                  </g>

                  {/* Node 2: Data Hub */}
                  <g onClick={() => onNavigate('data-input')} className="cursor-pointer">
                    <rect x="268" y="22" width="202" height="92" rx="10" fill="var(--surface-card)" stroke="#2563EB" strokeWidth="1.8" />
                    <text x="282" y="44" fill="#3B82F6" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 02 · SATU PINTU DATA</text>
                    <text x="282" y="64" fill="var(--text-primary)" fontSize="13" fontWeight="700">Data Hub &amp; Connectors</text>
                    <text x="282" y="82" fill="var(--text-muted)" fontSize="10.5">Input manual, batch CSV,</text>
                    <text x="282" y="97" fill="var(--text-muted)" fontSize="10.5">World Bank/ECB &amp; lineage</text>
                  </g>

                  {/* Node 3A: 9 Core Finance */}
                  <g onClick={() => onNavigate('financial')} className="cursor-pointer">
                    <rect x="554" y="14" width="236" height="88" rx="10" fill="var(--surface-card)" stroke="#10B981" strokeWidth="1.8" />
                    <text x="568" y="36" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 03A · INTERNAL (01–09)</text>
                    <text x="568" y="56" fill="var(--text-primary)" fontSize="13" fontWeight="700">9 Pusat Keuangan &amp; Bisnis</text>
                    <text x="568" y="74" fill="var(--text-muted)" fontSize="10.5">GL, Cost, Budget, PO, Aset,</text>
                    <text x="568" y="89" fill="var(--text-muted)" fontSize="10.5">PSAK 116, Kas, Pajak &amp; Risiko</text>
                  </g>

                  {/* Node 3B: Economic & Sim */}
                  <g onClick={() => onNavigate('econ-scenario-lab')} className="cursor-pointer">
                    <rect x="554" y="130" width="236" height="92" rx="10" fill="var(--surface-card)" stroke="#0D9488" strokeWidth="1.8" />
                    <text x="568" y="152" fill="#14B8A6" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 03B · EKSTERNAL &amp; LAB</text>
                    <text x="568" y="172" fill="var(--text-primary)" fontSize="13" fontWeight="700">Ekonomi &amp; Simulation Lab</text>
                    <text x="568" y="190" fill="var(--text-muted)" fontSize="10.5">Makro/FX, Regional BPS,</text>
                    <text x="568" y="205" fill="var(--text-muted)" fontSize="10.5">Transmisi, Monte Carlo &amp; Matrix</text>
                  </g>

                  {/* Node 4: Synthesis (Graph + AI) */}
                  <g onClick={() => onNavigate('ai-analyst')} className="cursor-pointer">
                    <rect x="856" y="64" width="168" height="104" rx="10" fill="var(--surface-card)" stroke="#0284C7" strokeWidth="1.8" />
                    <text x="870" y="86" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 04 · SINTESIS</text>
                    <text x="870" y="106" fill="var(--text-primary)" fontSize="13" fontWeight="700">Graph &amp; AI</text>
                    <text x="870" y="124" fill="var(--text-muted)" fontSize="10.5">Relasi lintas domain,</text>
                    <text x="870" y="139" fill="var(--text-muted)" fontSize="10.5">AI Copilot &amp; Pustaka</text>
                    <text x="870" y="154" fill="var(--text-muted)" fontSize="10.5">Riset (Grounded SQL)</text>
                  </g>

                  {/* Node 5: Executive Decision */}
                  <g onClick={() => onNavigate('executive')} className="cursor-pointer">
                    <rect x="854" y="252" width="170" height="92" rx="10" fill="var(--surface-card)" stroke="#2563EB" strokeWidth="2" />
                    <text x="868" y="274" fill="#3B82F6" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 05 · KEPUTUSAN</text>
                    <text x="868" y="294" fill="var(--text-primary)" fontSize="13" fontWeight="700">Executive &amp; Capital</text>
                    <text x="868" y="312" fill="var(--text-muted)" fontSize="10.5">Sankey P&amp;L, Radar,</text>
                    <text x="868" y="327" fill="var(--text-muted)" fontSize="10.5">NPV/IRR &amp; Action Plan</text>
                  </g>

                  {/* Node 6: Governance & Audit */}
                  <g onClick={() => onNavigate('workflows')} className="cursor-pointer">
                    <rect x="362" y="252" width="232" height="92" rx="10" fill="var(--surface-card)" stroke="#10B981" strokeWidth="1.8" />
                    <text x="376" y="274" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">TAHAP 06 · KEPATUHAN</text>
                    <text x="376" y="294" fill="var(--text-primary)" fontSize="13" fontWeight="700">Governance, SoD &amp; Audit</text>
                    <text x="376" y="312" fill="var(--text-muted)" fontSize="10.5">Anti self-approval, uji formula</text>
                    <text x="376" y="327" fill="var(--text-muted)" fontSize="10.5">&amp; jejak audit append-only</text>
                  </g>
                </svg>
              </div>
            </div>
          )}

          {/* DIAGRAM 2: ALUR UANG & KENDALI KEUANGAN (Domain 01–09) */}
          {diagramMode === 'money' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>Diagram 2 — Alur Uang &amp; Kendali Keuangan (Domain 01–09):</strong> Menunjukkan bagaimana transaksi pengadaan, anggaran, biaya produksi, aset, dan sewa PSAK 116 mengalir ke General Ledger, Treasury, Pajak, dan Risiko hingga membentuk Laba Bersih konsolidasi.
              </p>
              <div
                className="overflow-x-auto rounded-xl border p-3"
                style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-hairline)' }}
              >
                <svg
                  viewBox="0 0 1040 330"
                  className="w-full min-w-[780px] h-auto"
                  role="img"
                  aria-label="Diagram Alur Uang dan Kendali Keuangan 9 Domain EIOS"
                >
                  <defs>
                    <marker id="arrow-emerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                      <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#10B981" />
                    </marker>
                  </defs>

                  {/* Connectors */}
                  <line x1="186" y1="64" x2="226" y2="64" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <line x1="396" y1="64" x2="436" y2="64" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 606 64 L 634 64 L 634 148 L 656 148" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 186 64 L 204 64 L 204 166 L 226 166" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 396 166 L 634 166 L 634 162 L 656 162" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 396 266 L 634 266 L 634 176 L 656 176" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />

                  {/* From GL to Treasury, Tax, Risk */}
                  <path d="M 836 144 L 860 144 L 860 64 L 878 64" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <line x1="836" y1="164" x2="878" y2="164" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />
                  <path d="M 836 184 L 860 184 L 860 266 L 878 266" fill="none" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrow-emerald)" />

                  {/* Nodes */}
                  <g onClick={() => onNavigate('procurement')} className="cursor-pointer">
                    <rect x="16" y="24" width="170" height="80" rx="9" fill="var(--surface-card)" stroke="#2563EB" strokeWidth="1.6" />
                    <text x="28" y="46" fill="#3B82F6" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">04 · PROCUREMENT</text>
                    <text x="28" y="65" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">PR → PO → GR</text>
                    <text x="28" y="83" fill="var(--text-muted)" fontSize="10">3-Way Match (5%)</text>
                  </g>

                  <g onClick={() => onNavigate('budget')} className="cursor-pointer">
                    <rect x="232" y="24" width="164" height="80" rx="9" fill="var(--surface-card)" stroke="#C8922A" strokeWidth="1.6" />
                    <text x="244" y="46" fill="#C8922A" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">03 · BUDGET</text>
                    <text x="244" y="65" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Budget Control</text>
                    <text x="244" y="83" fill="var(--text-muted)" fontSize="10">Cek pagu &amp; BvA</text>
                  </g>

                  <g onClick={() => onNavigate('cost')} className="cursor-pointer">
                    <rect x="442" y="24" width="164" height="80" rx="9" fill="var(--surface-card)" stroke="#0D9488" strokeWidth="1.6" />
                    <text x="454" y="46" fill="#14B8A6" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">02 · COSTING</text>
                    <text x="454" y="65" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Cost Intelligence</text>
                    <text x="454" y="83" fill="var(--text-muted)" fontSize="10">ABC, Unit Cost &amp; BEP</text>
                  </g>

                  <g onClick={() => onNavigate('fixed-assets')} className="cursor-pointer">
                    <rect x="232" y="126" width="164" height="80" rx="9" fill="var(--surface-card)" stroke="#0284C7" strokeWidth="1.6" />
                    <text x="244" y="148" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">05 · ASSETS</text>
                    <text x="244" y="167" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Fixed Assets</text>
                    <text x="244" y="185" fill="var(--text-muted)" fontSize="10">Depresiasi PSAK/Pajak</text>
                  </g>

                  <g onClick={() => onNavigate('leases')} className="cursor-pointer">
                    <rect x="232" y="226" width="164" height="80" rx="9" fill="var(--surface-card)" stroke="#0284C7" strokeWidth="1.6" />
                    <text x="244" y="248" fill="#38BDF8" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">06 · LEASE</text>
                    <text x="244" y="267" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Lease PSAK 116</text>
                    <text x="244" y="285" fill="var(--text-muted)" fontSize="10">PV Liabilitas &amp; ROU</text>
                  </g>

                  {/* Central Hub: General Ledger */}
                  <g onClick={() => onNavigate('financial')} className="cursor-pointer">
                    <rect x="662" y="112" width="174" height="104" rx="11" fill="var(--surface-card)" stroke="#10B981" strokeWidth="2.2" />
                    <text x="676" y="136" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">01 · BUKU BESAR</text>
                    <text x="676" y="158" fill="var(--text-primary)" fontSize="13.5" fontWeight="700">General Ledger</text>
                    <text x="676" y="178" fill="var(--text-muted)" fontSize="10.5">Double-Entry (D=K)</text>
                    <text x="676" y="194" fill="var(--text-muted)" fontSize="10.5">Neraca &amp; Sankey P&amp;L</text>
                  </g>

                  {/* Right Outcomes */}
                  <g onClick={() => onNavigate('treasury')} className="cursor-pointer">
                    <rect x="884" y="24" width="144" height="80" rx="9" fill="var(--surface-card)" stroke="#10B981" strokeWidth="1.6" />
                    <text x="896" y="46" fill="#10B981" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">07 · TREASURY</text>
                    <text x="896" y="65" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Kas &amp; DSCR</text>
                    <text x="896" y="83" fill="var(--text-muted)" fontSize="10">Kas bebas &amp; kredit</text>
                  </g>

                  <g onClick={() => onNavigate('tax')} className="cursor-pointer">
                    <rect x="884" y="124" width="144" height="80" rx="9" fill="var(--surface-card)" stroke="#C8922A" strokeWidth="1.6" />
                    <text x="896" y="146" fill="#C8922A" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">08 · PAJAK ID</text>
                    <text x="896" y="165" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Tax Compliance</text>
                    <text x="896" y="183" fill="var(--text-muted)" fontSize="10">PPN, PPh &amp; Fiskal</text>
                  </g>

                  <g onClick={() => onNavigate('risk')} className="cursor-pointer">
                    <rect x="884" y="226" width="144" height="80" rx="9" fill="var(--surface-card)" stroke="#E11D48" strokeWidth="1.6" />
                    <text x="896" y="248" fill="#FB7185" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">09 · RISIKO</text>
                    <text x="896" y="267" fill="var(--text-primary)" fontSize="12.5" fontWeight="700">Enterprise Risk</text>
                    <text x="896" y="285" fill="var(--text-muted)" fontSize="10">Matriks 5×5 &amp; KRI</text>
                  </g>
                </svg>
              </div>
            </div>
          )}

          {/* DIAGRAM 3: SEQUENCE PENGAMBILAN KEPUTUSAN STRATEGIS */}
          {diagramMode === 'decision' && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                <strong>Diagram 3 — Alur Pengambilan Keputusan Strategis (Dari Sinyal Makro ke Eksekusi Diaudit):</strong> Memperlihatkan urutan langkah logis ketika direksi menghadapi perubahan kurs, inflasi, atau rencana investasi baru.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
                {[
                  {
                    step: 'LANGKAH 1',
                    actor: 'Data Hub & Konektor',
                    action: 'Tarik Data Aktual + Kurs & Inflasi',
                    desc: 'Menggabungkan laporan GL aktual dengan kurs USD/IDR dan indikator makro terbaru.',
                    target: 'data-input' as CenterId,
                    color: '#2563EB',
                  },
                  {
                    step: 'LANGKAH 2',
                    actor: 'Transmission & Simulation Lab',
                    action: 'Hitung Rambatan & Stress Test',
                    desc: 'Ukur dampak ke COGS/kas lewat Transmission Map, Sensitivity Matrix, dan Monte Carlo.',
                    target: 'econ-scenario-lab' as CenterId,
                    color: '#0D9488',
                  },
                  {
                    step: 'LANGKAH 3',
                    actor: 'Graph & AI Copilot',
                    action: 'Sintesis Bukti & Opsi Strategis',
                    desc: 'AI merangkum akar masalah dan 2–3 pilihan aksi dengan sitasi angka SQLite terverifikasi.',
                    target: 'ai-analyst' as CenterId,
                    color: '#0284C7',
                  },
                  {
                    step: 'LANGKAH 4',
                    actor: 'Direksi / CFO',
                    action: 'Evaluasi NPV/IRR & Pilih Opsi',
                    desc: 'Menilai proyeksi laba, likuiditas, dan mengubah insight menjadi Keputusan & Action Plan.',
                    target: 'executive' as CenterId,
                    color: '#C8922A',
                  },
                  {
                    step: 'LANGKAH 5',
                    actor: 'Governance (SoD & Audit)',
                    action: 'Otorisasi Berjenjang & Audit Trail',
                    desc: 'Validasi anti self-approval dan perekaman permanen untuk pemantauan hasil nyata.',
                    target: 'workflows' as CenterId,
                    color: '#10B981',
                  },
                ].map((item, idx) => (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => onNavigate(item.target)}
                    className="eios-focus text-left rounded-xl border p-3.5 transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-2.5 cursor-pointer"
                    style={{ backgroundColor: 'var(--surface-subtle)', borderColor: 'var(--border-default)' }}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono font-bold" style={{ color: item.color }}>
                          {item.step}
                        </span>
                        {idx < 4 ? (
                          <ArrowRight className="w-3.5 h-3.5 opacity-55" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" style={{ color: item.color }} aria-hidden="true" />
                        )}
                      </div>
                      <div className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        {item.actor}
                      </div>
                      <div className="text-xs font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {item.action}
                      </div>
                      <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {item.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: 'var(--brand-primary)' }}>
                      Buka modul <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>
      )}

      {/* VIEW 2: PERSUASIVE, FLOWING 20-MODULE & SUB-MODULE GUIDE */}
      {innerView === 'guide' && (
        <div className="space-y-4">
          <div
            className="rounded-xl border p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
            style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-default)' }}
          >
            <div className="relative flex-1 max-w-md">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari modul, sub-modul, atau kebutuhan bisnis (mis. pajak, kas, Monte Carlo)..."
                aria-label="Cari dalam panduan modul"
                className="eios-field w-full pl-9 pr-3 py-1.5 text-xs rounded-md border"
                style={{
                  backgroundColor: 'var(--surface-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Semua (20)' },
                { id: 'Pilar I · Executive & Intelligence', label: 'Pilar I · Executive (4)' },
                { id: 'Pilar II · Finance & Operations (01–09)', label: 'Pilar II · Finance (9)' },
                { id: 'Pilar III · Economic & Simulation', label: 'Pilar III · Economic (4)' },
                { id: 'Pilar IV · Governance & System', label: 'Pilar IV · Governance (3)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPillarFilter(p.id)}
                  className="eios-focus px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors"
                  style={{
                    backgroundColor: pillarFilter === p.id ? 'var(--brand-primary)' : 'var(--surface-subtle)',
                    borderColor: pillarFilter === p.id ? 'var(--brand-primary)' : 'var(--border-default)',
                    color: pillarFilter === p.id ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredModules.map((mod) => (
              <article
                key={mod.number}
                className="eios-panel p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-mono" style={{ color: 'var(--brand-primary)' }}>
                        <span className="font-bold">MODUL {mod.number}</span>
                        <span>·</span>
                        <span style={{ color: 'var(--text-muted)' }}>{mod.pillar}</span>
                      </div>
                      <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                        {mod.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(mod.target)}
                      className="eios-focus inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-white shrink-0"
                      style={{ backgroundColor: 'var(--brand-primary)' }}
                    >
                      Buka
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="text-xs font-semibold leading-snug" style={{ color: 'var(--brand-gold)' }}>
                    {mod.headline}
                  </div>

                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {mod.persuasivePitch}
                  </p>

                  {mod.mergedFrom && (
                    <div
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10.5px] font-medium"
                      style={{ backgroundColor: 'var(--fin-profit-bg)', color: 'var(--fin-profit)' }}
                    >
                      <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{mod.mergedFrom}</span>
                    </div>
                  )}

                  {/* Sub-Modules List */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10.5px] font-semibold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      Isi Sub-Modul di Dalamnya:
                    </div>
                    <div className="space-y-1.5">
                      {mod.subModules.map((sub) => (
                        <button
                          key={`${mod.number}-${sub.name}`}
                          type="button"
                          onClick={() => onNavigate(sub.target)}
                          className="eios-focus w-full text-left p-2.5 rounded-lg border transition-colors flex items-start justify-between gap-2.5 cursor-pointer"
                          style={{
                            backgroundColor: 'var(--surface-subtle)',
                            borderColor: 'var(--border-hairline)',
                          }}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                              {sub.name}
                            </div>
                            <div className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--text-muted)' }}>
                              {sub.story}
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 3: ANTI-DUPLICATION CONSOLIDATION MAP */}
      {innerView === 'consolidation' && (
        <Panel
          title="Peta Penggabungan Modul Ganda (34 Menu → 20 Modul Terpadu)"
          subtitle="Setiap modul yang sebelumnya tumpang tindih kini disatukan ke dalam sub-tab yang rapi tanpa menghapus satu pun fitur"
          rightSlot={<StatusLabel status="41% LEBIH RINGKAS · ZERO DUPLIKASI" tone="success" />}
        >
          <div className="space-y-4">
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Sebelumnya aplikasi memiliki <strong>34 menu terpisah</strong> di sidebar sehingga pengguna sering menemukan dua menu Graph, tiga menu input/sinkronisasi data, hingga empat menu simulasi berbeda. Kini semuanya disederhanakan menjadi <strong>20 modul bersih dalam 4 pilar</strong>. Klik baris mana pun untuk langsung mencoba modul terpadunya.
            </p>
            <div tabIndex={0} role="region" aria-label="Tabel konsolidasi modul ganda" className="eios-table-region">
              <table className="eios-table">
                <thead>
                  <tr>
                    <th scope="col" className="text-left">Modul Terpadu Baru</th>
                    <th scope="col" className="text-left">Gabungan Sub-Modul Sebelumnya</th>
                    <th scope="col" className="text-right">Ringkasan</th>
                    <th scope="col" className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {MERGED_SUMMARY.map((row) => (
                    <tr key={row.unified}>
                      <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {row.unified}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{row.mergedFrom}</td>
                      <td className="text-right font-mono font-semibold" style={{ color: 'var(--fin-profit)' }}>
                        {row.count}
                      </td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => onNavigate(row.target)}
                          className="eios-focus inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                          style={{ color: 'var(--brand-primary)' }}
                        >
                          Buka <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}
