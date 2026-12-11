import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  CheckSquare,
  Database,
  ExternalLink,
  FlaskConical,
  Globe2,
  Landmark,
  Lock,
  Network,
  Sparkles,
} from 'lucide-react';
import { CenterId } from '../../types/eios';
import { Panel, StatusLabel } from '../ui/SharedPrimitives';

interface LogicalStage {
  step: string;
  id: string;
  title: string;
  question: string;
  narrative: string;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
  modules: Array<{ label: string; subModules: string; target: CenterId }>;
}

const LOGICAL_STAGES: LogicalStage[] = [
  {
    step: 'TAHAP 01 · AMANKAN & SIAPKAN',
    id: 'gate',
    title: 'Gerbang PIN & Konfigurasi Sistem',
    question: '“Siapa yang boleh masuk, dan bagaimana ruang kerja disesuaikan?”',
    narrative:
      'Setiap sesi dimulai dari gerbang PIN terenkripsi scrypt agar data keuangan sensitif tetap aman di perangkat lokal. Di sini pula Anda menyetel identitas perusahaan, kurs mata uang default, tema Obsidian/Ivory, dan kerapatan layar.',
    color: '#C8922A',
    icon: Lock,
    modules: [
      {
        label: 'Pengaturan, PIN & Design Tokens',
        subModules: 'Kunci PIN Login · Auto-Lock · Preferensi Aplikasi · Design Tokens · Kontrol .exe',
        target: 'settings',
      },
    ],
  },
  {
    step: 'TAHAP 02 · KUMPULKAN FAKTA',
    id: 'ingest',
    title: 'Data Hub — Satu Pintu Masuk Data Internal & Eksternal',
    question: '“Dari mana seluruh angka berasal dan apakah datanya valid?”',
    narrative:
      'Alih-alih menginput data berulang di banyak tempat, semua fakta operasional (jurnal, anggaran, aset, batch CSV/JSON) dan indikator ekonomi publik (World Bank, ECB FX, BPS) masuk melalui satu Data Hub dengan proteksi duplikasi (idempotency).',
    color: '#2563EB',
    icon: Database,
    modules: [
      {
        label: 'Data Hub & Connectors',
        subModules: 'Input & Import Batch · Konektor Ekonomi & Sync · Data Foundation & Lineage',
        target: 'data-input',
      },
    ],
  },
  {
    step: 'TAHAP 03 · KENDALIKAN OPERASIONAL & UANG',
    id: 'finance',
    title: '9 Pusat Operasional Keuangan & Bisnis (Domain 01–09)',
    question: '“Bagaimana uang berputar dari pengadaan hingga laba bersih & kepatuhan pajak?”',
    narrative:
      'Data mentah diolah oleh mesin akuntansi dan aturan bisnis deterministik: pengadaan diperiksa terhadap pagu anggaran, aset & sewa PSAK 116 disusutkan secara akurat, jurnal double-entry menutup buku ke Neraca & Laba Rugi, kas dijaga di Treasury, pajak Indonesia dihitung patuh aturan, dan risiko dipantau real-time.',
    color: '#10B981',
    icon: Landmark,
    modules: [
      { label: '01. General Ledger & P&L', subModules: 'Trial Balance · Sankey P&L · Struktur Modal · Jurnal · AP/AR · Closing', target: 'financial' },
      { label: '02. Cost Intelligence', subModules: 'Activity-Based Costing (ABC) · Unit Cost · Margin · BEP', target: 'cost' },
      { label: '03. Budget Control', subModules: 'Pagu OPEX/CAPEX · Commitment Gate · BvA Variance · EAC', target: 'budget' },
      { label: '04. Procurement & PO', subModules: 'Pemasok · PR → PO → GR · 3-Way Invoice Match (Toleransi 5%)', target: 'procurement' },
      { label: '05. Fixed Assets', subModules: 'Multi-Book PSAK vs Fiskal · Depresiasi · Maintenance & Downtime', target: 'fixed-assets' },
      { label: '06. Lease PSAK 116', subModules: 'Kontrak Sewa · IBR · Present Value Liabilitas & ROU Asset', target: 'leases' },
      { label: '07. Treasury & Kas', subModules: 'Bank Multi-Valas · Kas Bebas · Cash Forecast · Kredit & DSCR', target: 'treasury' },
      { label: '08. Tax Compliance (ID)', subModules: 'Tarif PPN & PPh 22% · SPT Masa · Rekonsiliasi Fiskal', target: 'tax' },
      { label: '09. Enterprise Risk', subModules: 'Matriks Risiko 5×5 · KRI · Internal Controls & Mitigasi', target: 'risk' },
    ],
  },
  {
    step: 'TAHAP 04 · UJI DAMPAK, RELASI & SIMULASI',
    id: 'intelligence',
    title: 'Intelijen Ekonomi, Graf Pengetahuan & Laboratorium Simulasi',
    question: '“Apa yang terjadi pada bisnis jika kurs, inflasi, atau suku bunga berubah?”',
    narrative:
      'Bisnis tidak berdiri di ruang hampa. Lapisan ini membaca tren makro, komoditas, dan wilayah, memetakan jalur rambatannya ke margin & utang perusahaan, menguji ribuan skenario Monte Carlo/Sensitivity/Ekonometrika, lalu menghubungkan semua bukti lewat Graph dan AI Analyst.',
    color: '#0D9488',
    icon: FlaskConical,
    modules: [
      { label: 'Macro, Monetary & Trade', subModules: 'Macro Overview · Monetary/CPI/FX · Komoditas & Tenaga Kerja', target: 'econ-overview' },
      { label: 'Industry, Regional & Spatial', subModules: '20 Sektor Industri · Wilayah BPS · Demografi, LQ & Shift-Share', target: 'econ-industry-regional' },
      { label: 'Transmission & Impact', subModules: 'Macro Transmission Map (T+0–12M) · Business Impact & WACC', target: 'econ-transmission-map' },
      { label: 'Simulation & Stress Lab', subModules: 'Scenario Lab · Sensitivity Matrix · Econometrics · Synthetic Stress', target: 'econ-scenario-lab' },
      { label: 'Ontology & Knowledge Graph', subModules: 'Enterprise Ontology Graph · Economic Knowledge Graph Temporal', target: 'graph' },
      { label: 'AI Analyst & Research', subModules: 'AI Executive Copilot (Grounded SQLite) · Research & Document Library', target: 'ai-analyst' },
    ],
  },
  {
    step: 'TAHAP 05 · PUTUSKAN, OTORISASI & AUDIT',
    id: 'decision',
    title: 'Keputusan Eksekutif, Pemisahan Tugas (SoD) & Audit Permanen',
    question: '“Keputusan apa yang diambil direksi, siapa menyetujui, dan bagaimana jejaknya diaudit?”',
    narrative:
      'Seluruh temuan diringkas di kokpit direksi bersama penilaian investasi (NPV/IRR). Setiap keputusan besar melewati antrian otorisasi Segregation of Duties (anti self-approval), diverifikasi oleh suite formula deterministik, dan terkunci selamanya dalam Audit Trail untuk pembelajaran siklus berikutnya.',
    color: '#0284C7',
    icon: BarChart3,
    modules: [
      { label: 'Executive & Investment', subModules: 'Executive Overview (Sankey, Radar, Value-Chain) · Investment & Capital', target: 'executive' },
      { label: 'Governance, Rules & Audit', subModules: 'Approvals (SoD) · Rules & Formula Test Suite · Immutable Audit Trail', target: 'workflows' },
    ],
  },
];

const MERGED_SUMMARY = [
  { unified: 'Executive & Investment', mergedFrom: 'Executive Overview + Investment & Executive', count: 2 },
  { unified: 'Data Hub & Connectors', mergedFrom: 'Input Data + Econ Data & Sync + Data Foundation', count: 3 },
  { unified: 'Ontology & Knowledge Graph', mergedFrom: 'Ontology Graph + Economic Knowledge Graph', count: 2 },
  { unified: 'AI Analyst & Research', mergedFrom: 'AI Research & Ask + Research & Knowledge Center', count: 2 },
  { unified: 'Macro, Monetary & Trade', mergedFrom: 'Macro Overview + Monetary/CPI/FX + Commodity & Labor', count: 3 },
  { unified: 'Industry, Regional & Spatial', mergedFrom: 'Industry & Regional + Demographic & Spatial', count: 2 },
  { unified: 'Transmission & Impact', mergedFrom: 'Transmission Map + Business Impact & Market', count: 2 },
  { unified: 'Simulation & Stress Lab', mergedFrom: 'Scenario Lab + Sensitivity Matrix + Econometrics + Synthetic Lab', count: 4 },
  { unified: 'Governance, Rules & Audit', mergedFrom: 'Approvals (SoD) + Rules & Calc + Audit Trail', count: 3 },
];

export function LogicalFlowDiagramView({ onNavigate }: { onNavigate: (center: CenterId) => void }) {
  const [selectedStageId, setSelectedStageId] = useState<string>('finance');
  const activeStage = LOGICAL_STAGES.find((s) => s.id === selectedStageId) || LOGICAL_STAGES[0];

  return (
    <div className="space-y-4">
      {/* Interactive Visual Logical Thinking Flowchart */}
      <Panel
        title="Diagram Alur Berpikir Logis Aplikasi EIOS (End-to-End Logical Thinking Flow)"
        subtitle="Klik salah satu dari 5 tahap berpikir di bawah untuk melihat peran bisnis, pertanyaan kunci, dan modul terpadunya"
        rightSlot={<StatusLabel status="20 MODUL TERPADU · ZERO DUPLIKASI" tone="info" />}
      >
        <div className="space-y-4">
          {/* 5-Stage Horizontal Flow Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 items-stretch">
            {LOGICAL_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isSelected = stage.id === selectedStageId;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setSelectedStageId(stage.id)}
                  className="eios-focus relative text-left rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-3 cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--surface-selected)' : 'var(--surface-subtle)',
                    borderColor: isSelected ? stage.color : 'var(--border-default)',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0"
                        style={{ backgroundColor: stage.color }}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono" style={{ color: 'var(--text-muted)' }}>
                        <span>{stage.modules.length} modul</span>
                        {idx < LOGICAL_STAGES.length - 1 && <ArrowRight className="w-3 h-3 opacity-60 hidden md:inline" aria-hidden="true" />}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono font-semibold tracking-wide" style={{ color: stage.color }}>
                      {stage.step}
                    </div>
                    <div className="text-xs font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {stage.title}
                    </div>
                  </div>
                  <p className="text-[11px] italic leading-snug" style={{ color: 'var(--text-muted)' }}>
                    {stage.question}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Feedback Loop Indicator */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg border text-[11px]"
            style={{
              backgroundColor: 'var(--surface-subtle)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <div className="flex items-center gap-2">
              <Globe2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
              <span>
                <strong>Siklus Umpan Balik Tertutup:</strong> Hasil keputusan pada <em>Tahap 05</em> terekam di Audit Trail dan memperbarui data operasional di <em>Tahap 02–03</em> untuk kalibrasi keputusan berikutnya.
              </span>
            </div>
            <span className="font-mono text-[10.5px]" style={{ color: 'var(--fin-profit)' }}>
              34 menu → 20 modul bersih
            </span>
          </div>

          {/* Active Stage Detail Inspector */}
          <div
            className="rounded-xl border p-4 space-y-4"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderColor: 'var(--border-default)',
            }}
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
              <div className="space-y-1 max-w-3xl">
                <div className="text-[11px] font-mono font-bold" style={{ color: activeStage.color }}>
                  {activeStage.step}
                </div>
                <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                  {activeStage.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {activeStage.narrative}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium shrink-0" style={{ color: 'var(--text-muted)' }}>
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pilih modul di bawah untuk langsung masuk</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {activeStage.modules.map((mod) => (
                <button
                  key={`${activeStage.id}-${mod.target}-${mod.label}`}
                  type="button"
                  onClick={() => onNavigate(mod.target)}
                  className="eios-focus text-left p-3 rounded-lg border transition-all hover:-translate-y-0.5 flex flex-col justify-between gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--surface-card)',
                    borderColor: 'var(--border-default)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {mod.label}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--brand-primary)' }} aria-hidden="true" />
                    </div>
                    <p className="text-[11px] mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                      {mod.subModules}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      {/* Consolidation Transparency Table */}
      <Panel
        title="Peta Penggabungan Modul Ganda (34 Menu → 20 Modul Terpadu)"
        subtitle="Modul dengan fungsi serumpun digabung ke dalam sub-tab terpadu agar navigasi ringkas tanpa kehilangan satu pun fitur"
      >
        <div tabIndex={0} role="region" aria-label="Tabel penggabungan modul ganda" className="eios-table-region">
          <table className="eios-table">
            <thead>
              <tr>
                <th scope="col" className="text-left">Modul Terpadu Baru</th>
                <th scope="col" className="text-left">Gabungan Sub-Modul Sebelumnya</th>
                <th scope="col" className="text-right">Jumlah Digabung</th>
              </tr>
            </thead>
            <tbody>
              {MERGED_SUMMARY.map((row) => (
                <tr key={row.unified}>
                  <td className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {row.unified}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{row.mergedFrom}</td>
                  <td className="text-right font-mono font-semibold" style={{ color: 'var(--brand-primary)' }}>
                    {row.count} → 1
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
