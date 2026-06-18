// components/VisualisasiOrgan.tsx
import React from 'react';
import { AlertTriangle, Activity, Heart, Shield } from 'lucide-react';

interface VisualisasiOrganProps {
  bahanList: string[];
  pH: number;
}

export default function VisualisasiOrgan({ bahanList, pH }: VisualisasiOrganProps) {
  // 1. ANALISIS KONDISI ZAT DAN DAMPAK MEDISNYA
  const adaCuka = bahanList.includes('Cuka Apel');
  const adaCola = bahanList.includes('Minuman Cola');
  const adaSusu = bahanList.includes('Susu Sapi');
  const adaYogurt = bahanList.includes('Yogurt Fermentasi');

  let tingkatBahaya = 0;
  let statusGigi = 'Kondisi Sehat';
  let statusLambung = 'Lapisan Mukosa Normal';
  let statusGinjal = 'Filtrasi Berjalan Baik';
  let catatanMedis = 'Belum ada paparan senyawa reaktif berlebih. Keseimbangan asam-basa (homeostasis) tubuh terjaga sempurna.';

  // Trigger warna/animasi organ spesifik (True jika mengalami kerusakan)
  let rusakGigi = false;
  let rusakLambung = false;
  let rusakGinjal = false;

  if (adaCuka && adaCola) {
    tingkatBahaya = 98;
    rusakGigi = true; rusakLambung = true; rusakGinjal = true;
    statusGigi = '⚠️ Erosi Email & Karies Akut';
    statusLambung = '💥 Kerusakan Mukosa Akibat Korosif Asam';
    statusGinjal = '🚨 Asidosi Metabolik (Beban Berat)';
    catatanMedis = 'Sangat Berbahaya! Kombinasi Asam Asetat pekat dan Asam Fosfat sintetis menghancurkan kalsium email gigi dengan cepat, memicu luka korosif pada epitel mukosa lambung, dan memaksa ginjal bekerja ekstra keras menyaring kelebihan ion hidrogen.';
  } else if (adaCola) {
    tingkatBahaya = 80;
    rusakGigi = true; rusakLambung = true;
    statusGigi = '⚠️ Demineralisasi Kalsium Gigi';
    statusLambung = '⚠️ Hiperasiditas & Refluks Asam';
    catatanMedis = 'Zat aditif asam fosfat mengikat mineral penting dalam tubuh, mengikis lapisan pelindung gigi, serta memicu sekresi asam lambung berlebih (memicu penyakit GERD).';
  } else if (adaCuka) {
    tingkatBahaya = 70;
    rusakGigi = true; rusakLambung = true;
    statusGigi = 'Gigi Ngilu / Sensitif';
    statusLambung = '⚠️ Iritasi Dinding Mukosa Lambung';
    catatanMedis = 'Asam asetat murni memiliki sifat korosif yang dapat mengiritasi dinding lambung yang kosong, menyebabkan sensasi terbakar di ulu hati (heartburn).';
  } else if (adaYogurt) {
    tingkatBahaya = 20;
    rusakLambung = true;
    statusLambung = 'Peningkatan Asam Ringan (Normal)';
    catatanMedis = 'Kandungan asam laktat dalam yogurt difermentasi secara alami, relatif bersahabat bagi pencernaan dan mengandung bakteri probiotik baik.';
  } else if (adaSusu) {
    tingkatBahaya = 0;
    catatanMedis = 'Kalsium dan kasein dalam susu sapi murni melapisi lambung dengan efek buffer (penahan), menurunkan keasaman zat asing dengan efektif.';
  }

  // Skenario Efek Netralisasi / Buffer sesuai RPP (Asam + Susu/Air)
  if ((adaCuka || adaCola) && (adaSusu || bahanList.includes('Air Murni'))) {
    tingkatBahaya = Math.max(15, tingkatBahaya - 45);
    rusakGinjal = false;
    statusLambung += ' (Tereduksi Cairan Buffer)';
    catatanMedis += ' (Namun, berkat penambahan agen penetral/susu, molekul asam berhasil diencerkan sehingga tingkat destruksi sel organ dapat dihambat).';
  }

  const getWarnaAncaman = (persen: number) => {
    if (persen < 30) return '#10B981'; // Hijau aman
    if (persen < 75) return '#F59E0B'; // Oranye waspada
    return '#EF4444'; // Merah bahaya
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', borderRadius: '18px', border: '1px solid #E5E7EB', padding: '18px', marginTop: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.02)' }}>
      
      {/* ── HEADER PANEL MONITORING ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity style={{ width: '18px', height: '18px', color: getWarnaAncaman(tingkatBahaya), animation: tingkatBahaya > 70 ? 'pulse 1s infinite' : 'none' }} />
          <span style={{ fontSize: '12px', fontWeight: '800', color: '#1F2937', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Pemantauan Destruksi Organ Dalam
          </span>
        </div>
        <span style={{ fontSize: '10px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '6px', backgroundColor: tingkatBahaya > 60 ? '#FEF2F2' : '#F0FDF4', color: tingkatBahaya > 60 ? '#EF4444' : '#10B981' }}>
          {tingkatBahaya > 60 ? '🔴 KRITIS' : '🟢 STABIL'}
        </span>
      </div>

      {/* ── LIVE RISK PROGRESS BAR ── */}
      <div style={{ marginBottom: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '5px' }}>
          <span style={{ color: '#6B7280', fontWeight: '600' }}>Skala Kerusakan Jaringan:</span>
          <span style={{ fontWeight: '900', color: getWarnaAncaman(tingkatBahaya) }}>{tingkatBahaya}%</span>
        </div>
        <div style={{ width: '100%', height: '8px', backgroundColor: '#E5E7EB', borderRadius: '6px', overflow: 'hidden' }}>
          <div style={{ width: `${tingkatBahaya}%`, height: '100%', backgroundColor: getWarnaAncaman(tingkatBahaya), transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }} />
        </div>
      </div>

      {/* ── INLINE REALISTIS ANIMATION CSS EFFECTS ── */}
      <style>{`
        @keyframes organPulse {
          0% { fill: #FCA5A5; filter: drop-shadow(0 0 3px #EF4444); }
          50% { fill: #EF4444; filter: drop-shadow(0 0 12px #DC2626); }
          100% { fill: #FCA5A5; filter: drop-shadow(0 0 3px #EF4444); }
        }
        .organ-destruksi {
          animation: organPulse 1s infinite ease-in-out !important;
          stroke: #7F1D1D !important;
          stroke-width: 2px !important;
        }
        .organ-normal {
          transition: fill 0.5s ease;
        }
      `}</style>

      {/* ── UTAMA: VISUAL LAYOUT GRID ANATOMI REALISTIS ── */}
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center' }}>
        
        {/* SISI KIRI: MODEL VISUALISASI ANATOMI MEDIS REALISTIS (Vektor Terperinci) */}
        <div style={{ flex: '1', display: 'flex', justifyContent: 'center', backgroundColor: '#FAFAFA', borderRadius: '16px', padding: '12px', border: '1px solid #F0F0F0', maxWidth: '150px' }}>
          <svg width="130" height="260" viewBox="0 0 120 240" style={{ overflow: 'visible' }}>
            
            {/* 1. Transparan Siluet Tubuh Manusia (Latar Belakang) */}
            <path d="M60,10 C66,10 71,15 70,24 C68,28 73,31 78,35 C88,43 94,60 90,90 C88,100 85,115 86,125 C88,130 83,132 80,122 C76,112 75,95 75,85 L76,135 L78,185 C80,200 78,225 75,230 C72,232 68,230 68,220 L66,170 L63,140 L60,140 L57,140 L54,170 L52,220 C52,230 48,232 45,230 C42,225 40,200 42,185 L44,135 L45,85 C45,95 44,112 40,122 C37,132 32,130 34,125 C35,115 32,100 30,90 C26,60 32,43 42,35 C47,31 52,28 50,24 C49,15 54,10 60,10 Z" 
              fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1.5" />

            {/* 2. Anatomi Kerongkongan (Esophagus) */}
            <path d="M59,38 L59,62 L61,62 L61,38 Z" fill="#E2E8F0" stroke="#CBD5E1" strokeWidth="0.5" />

            {/* 3. REAL VISUALISASI: STRUKTUR GIGI DAN RONGGA MULUT */}
            <g className={rusakGigi ? 'organ-destruksi' : 'organ-normal'}>
              {/* Rahang Atas & Bawah */}
              <path d="M55,27 Q60,24 65,27 Q65,31 60,33 Q55,31 55,27 Z" fill={rusakGigi ? '#FCA5A5' : '#E2E8F0'} stroke="#94A3B8" strokeWidth="0.75" />
              {/* Detail Deretan Gigi Kecil */}
              <rect x="57" y="27" width="1.5" height="2" fill="#FFF" />
              <rect x="59.5" y="27" width="1.5" height="2" fill="#FFF" />
              <rect x="61.5" y="27" width="1.5" height="2" fill="#FFF" />
            </g>

            {/* 4. REAL VISUALISASI: JANTUNG (Sebagai Komponen Acuan) */}
            <path d="M56,58 Q60,52 64,58 Q60,66 56,58 Z" fill="#FDA4AF" stroke="#E11D48" strokeWidth="0.75" opacity="0.6" />

            {/* 5. REAL VISUALISASI: ANATOMI LAMBUNG UTUH (Berbentuk Kantung Medis Asli) */}
            <g className={rusakLambung ? 'organ-destruksi' : 'organ-normal'}>
              {/* Struktur kurvatura mayor dan minor organ lambung */}
              <path d="M58,62 C58,62 50,65 48,73 C46,82 52,94 62,94 C74,94 76,82 72,75 C69,69 62,68 62,62 Z" 
                fill={rusakLambung ? '#FCA5A5' : '#CBD5E1'} stroke="#64748B" strokeWidth="1" />
              {/* Efek Cairan Asam Korosif di dalam lambung (Muncul jika rusak) */}
              {rusakLambung && (
                <path d="M48,78 C52,82 58,82 64,80 C68,85 68,91 62,92 C52,92 48,86 48,78 Z" fill="#EF4444" opacity="0.75" />
              )}
            </g>

            {/* 6. REAL VISUALISASI: SEPASANG GINJAL KANAN & KIRI (Bentuk Kacang Merah) */}
            <g className={rusakGinjal ? 'organ-destruksi' : 'organ-normal'}>
              {/* Ginjal Kiri */}
              <path d="M46,100 C43,101 43,107 46,108 C48,106 48,102 46,100 Z" fill={rusakGinjal ? '#FCA5A5' : '#94A3B8'} stroke="#475569" strokeWidth="0.75" />
              {/* Ginjal Kanan */}
              <path d="M74,100 C77,101 77,107 74,108 C72,106 72,102 74,100 Z" fill={rusakGinjal ? '#FCA5A5' : '#94A3B8'} stroke="#475569" strokeWidth="0.75" />
            </g>

            {/* 7. GARIS POINTER MEDIS HUBUNGAN KE INDIKATOR TEKS */}
            {rusakGigi && <line x1="66" y1="28" x2="105" y2="28" stroke="#EF4444" strokeWidth="1" strokeDasharray="3,2" />}
            {rusakLambung && <line x1="72" y1="82" x2="105" y2="82" stroke="#EF4444" strokeWidth="1" strokeDasharray="3,2" />}
            {rusakGinjal && <line x1="77" y1="104" x2="105" y2="115" stroke="#EF4444" strokeWidth="1" strokeDasharray="3,2" />}
          </svg>
        </div>

        {/* SISI KANAN: STATUS KONDISI PATOLOGI ORGAN (Lebih Detail Infografis) */}
        <div style={{ flex: '1.4', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          
          <div style={{ padding: '8px 12px', backgroundColor: rusakGigi ? '#FFF5F5' : '#F9FAFB', borderRadius: '10px', border: rusakGigi ? '1px solid #FEE2E2' : '1px solid #E5E7EB' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: '800', color: '#6B7280' }}>
              <span>🦷 RONGGA MULUT & EMAIL GIGI</span>
            </div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: rusakGigi ? '#DC2626' : '#1F2937', marginTop: '3px' }}>{statusGigi}</div>
          </div>

          <div style={{ padding: '8px 12px', backgroundColor: rusakLambung ? '#FFF5F5' : '#F9FAFB', borderRadius: '10px', border: rusakLambung ? '1px solid #FEE2E2' : '1px solid #E5E7EB' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: '800', color: '#6B7280' }}>
              <span>🫁 SISTEM GASTROINTESTINAL (LAMBUNG)</span>
            </div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: rusakLambung ? '#DC2626' : '#1F2937', marginTop: '3px' }}>{statusLambung}</div>
          </div>

          <div style={{ padding: '8px 12px', backgroundColor: rusakGinjal ? '#FFF5F5' : '#F9FAFB', borderRadius: '10px', border: rusakGinjal ? '1px solid #FEE2E2' : '1px solid #E5E7EB' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: '800', color: '#6B7280' }}>
              <span>🔮 EKSKRESI URINARIA (SEPASANG GINJAL)</span>
            </div>
            <div style={{ fontSize: '12px', fontWeight: '800', color: rusakGinjal ? '#DC2626' : '#1F2937', marginTop: '3px' }}>{statusGinjal}</div>
          </div>

        </div>
      </div>

      {/* ── KOTAK ANALISIS PATOFISIOLOGI MEDIS (UNTUK LKPD SISWA) ── */}
      <div style={{ marginTop: '14px', backgroundColor: '#F8F9FF', border: '1px solid #E0E7FF', borderRadius: '12px', padding: '12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
        <AlertTriangle style={{ width: '16px', height: '16px', color: '#6366F1', flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '11px', color: '#374151', margin: 0, lineHeight: '1.5' }}>
          <strong>Patofisiologi Biologi:</strong> {catatanMedis}
        </div>
      </div>

    </div>
  );
}