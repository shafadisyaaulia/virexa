// components/LabSimulator.tsx
"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, Hand, Video, RefreshCw, Layers, Check, X, VideoOff,
         Beaker, Droplets, AlertTriangle, ShieldCheck, Volume2, VolumeX,
         FlaskConical, BookOpen, Lightbulb, ClipboardList } from 'lucide-react';
import * as tf from '@tensorflow/tfjs';
import * as tmImage from '@teachablemachine/image';
import VisualisasiOrgan from './VisualisasiOrgan'; // Import komponen baru

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/zgMrK9Ovj/";

const DAFTAR_BAHAN: Record<string, {
  nama: string; warnaHex: string; pH: number; aman: boolean; icon: string;
  jenisZat: string; senyawaDominan: string; dampakTubuh: string;
  warnaCampuran: string; hipotesis: string;
}> = {
  'Susu Sapi':     { nama: 'Susu Sapi',        warnaHex: '#F3F4F6', pH: 6.6, aman: true,  icon: '🥛', jenisZat: 'Hampir Netral', senyawaDominan: 'Kasein, Laktosa, Ca²⁺', dampakTubuh: 'Aman dikonsumsi. Mendukung kesehatan tulang dan sistem pencernaan.', warnaCampuran: 'rgba(243,244,246,0.95)', hipotesis: 'pH susu ≈ 6.6 karena mengandung asam laktat ringan dari fermentasi alami.' },
  'Cuka Apel':     { nama: 'Cuka Apel',         warnaHex: '#F59E0B', pH: 3.2, aman: false, icon: '🍎', jenisZat: 'Asam Kuat',    senyawaDominan: 'CH₃COOH (Asam Asetat)', dampakTubuh: 'Berbahaya jika dikonsumsi berlebihan. Merusak email gigi dan iritasi lambung.', warnaCampuran: 'rgba(245,158,11,0.7)', hipotesis: 'pH cuka ≈ 3.2 karena asam asetat melepas banyak ion H⁺ dalam air.' },
  'Minuman Cola':  { nama: 'Minuman Cola',      warnaHex: '#7F1D1D', pH: 2.5, aman: false, icon: '🥤', jenisZat: 'Asam Sangat Kuat', senyawaDominan: 'H₃PO₄ + CO₂ → H₂CO₃', dampakTubuh: 'Konsumsi rutin merusak email gigi, meningkatkan risiko osteoporosis, dan merangsang asam lambung.', warnaCampuran: 'rgba(127,29,29,0.75)', hipotesis: 'pH cola ≈ 2.5 karena asam fosfat dan karbonat melepas H⁺ sangat banyak.' },
  'Yogurt':        { nama: 'Yogurt Fermentasi', warnaHex: '#FEF3C7', pH: 4.0, aman: true,  icon: '🍦', jenisZat: 'Asam Sedang',  senyawaDominan: 'C₃H₆O₃ (Asam Laktat)', dampakTubuh: 'Aman secukupnya. Probiotik baik untuk pencernaan. Tetap perlu dibatasi bagi penderita maag.', warnaCampuran: 'rgba(254,243,199,0.9)', hipotesis: 'pH yogurt ≈ 4.0 karena bakteri fermentasi menghasilkan asam laktat.' },
  'Air Kelapa':    { nama: 'Air Kelapa',        warnaHex: '#D1FAE5', pH: 6.2, aman: true,  icon: '🥥', jenisZat: 'Hampir Netral', senyawaDominan: 'Elektrolit: K⁺, Na⁺, Mg²⁺', dampakTubuh: 'Sangat aman. Menghidrasi dan menyeimbangkan elektrolit tubuh.', warnaCampuran: 'rgba(209,250,229,0.85)', hipotesis: 'pH air kelapa ≈ 6.2 karena kandungan elektrolit alami yang menyeimbangkan asam-basa.' },
  'Air Murni':     { nama: 'Air Murni',         warnaHex: '#BAE6FD', pH: 7.0, aman: true,  icon: '💧', jenisZat: 'Netral',        senyawaDominan: 'H₂O', dampakTubuh: 'Aman dan penting untuk kehidupan. pH netral ideal untuk tubuh.', warnaCampuran: 'rgba(186,230,253,0.7)', hipotesis: 'pH air murni = 7.0 karena konsentrasi H⁺ dan OH⁻ seimbang sempurna.' },
};

function campurWarna(hexColors: string[]): string {
  if (!hexColors.length) return '#BAE6FD';
  const p = (h: string) => ({ r: parseInt(h.slice(1,3),16), g: parseInt(h.slice(3,5),16), b: parseInt(h.slice(5,7),16) });
  const s = hexColors.map(p).reduce((a,c)=>({r:a.r+c.r,g:a.g+c.g,b:a.b+c.b}),{r:0,g:0,b:0});
  const n = hexColors.length;
  const h = (v: number) => Math.round(v/n).toString(16).padStart(2,'0');
  return `#${h(s.r)}${h(s.g)}${h(s.b)}`;
}
function hitungPH(pHList: number[]): number {
  if (!pHList.length) return 7;
  return pHList.reduce((a,b)=>a+b,0)/pHList.length;
}
function pHKesimpulan(pH: number, aman: boolean): { teks: string; warna: string; bg: string } {
  if (!aman)     return { teks: '⚠️ CAMPURAN BERBAHAYA — Tidak aman dikonsumsi!', warna: '#991B1B', bg: '#FEF2F2' };
  if (pH < 4)    return { teks: '🔴 SANGAT ASAM — Berbahaya bagi organ lambung', warna: '#DC2626', bg: '#FFF0F0' };
  if (pH < 6)    return { teks: '🟠 ASAM — Perlu pembatasan konsumsi', warna: '#EA580C', bg: '#FFF7ED' };
  if (pH <= 8)   return { teks: '🟢 RELATIF AMAN — Mendekati netral', warna: '#065F46', bg: '#F0FDF4' };
  return          { teks: '🔵 BASA — Tidak baik untuk dikonsumsi', warna: '#1E40AF', bg: '#EFF6FF' };
}

function bicara(teks: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(teks);
  u.lang = 'id-ID'; u.rate = 0.95; u.pitch = 1.0; u.volume = 1;
  window.speechSynthesis.speak(u);
}

interface FeedbackData {
  bahan: string; pH: number; jenisZat: string; senyawa: string; dampak: string; hipotesis: string; aman: boolean;
}

function FeedbackPopup({ data, onClose, onTuang, suaraAktif }: { data: FeedbackData; onClose: () => void; onTuang: () => void; suaraAktif: boolean }) {
  const [activeTab, setActiveTab] = useState<'info'|'hipotesis'|'dampak'>('info');

  useEffect(() => {
    if (suaraAktif) {
      bicara(`${data.bahan} terdeteksi. pH senilai ${data.pH.toFixed(1)}. Silakan pelajari data zat atau langsung tuangkan.`);
    }
  }, [data.bahan]);

  const tabs: { id: 'info'|'hipotesis'|'dampak'; label: string; icon: string }[] = [
    { id: 'info', label: 'Info Zat', icon: '🔬' },
    { id: 'hipotesis', label: 'Hipotesis', icon: '💡' },
    { id: 'dampak', label: 'Dampak Tubuh', icon: '🫀' },
  ];

  const pHColor = data.pH < 4 ? '#EF4444' : data.pH < 6.5 ? '#F97316' : data.pH <= 7.5 ? '#10B981' : '#3B82F6';

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ backgroundColor: '#fff', borderRadius: '24px', width: '100%', maxWidth: '440px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '22px 24px 16px', background: data.aman ? 'linear-gradient(135deg, #F0FDF4, #DCFCE7)' : 'linear-gradient(135deg, #FEF2F2, #FEE2E2)', borderBottom: '1px solid #F0F0F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '40px' }}>{DAFTAR_BAHAN[data.bahan]?.icon}</span>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '700', color: data.aman ? '#059669' : '#DC2626', textTransform: 'uppercase' }}>
                  {data.aman ? '✅ AMAN DIKONSUMSI' : '⚠️ KHAS ASAM/REAKTIF'}
                </div>
                <div style={{ fontSize: '20px', fontWeight: '900', color: '#111', marginTop: '2px' }}>{data.bahan}</div>
                <div style={{ fontSize: '12px', color: '#6B7280' }}>{data.jenisZat}</div>
              </div>
            </div>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: pHColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
              <div style={{ fontSize: '16px', fontWeight: '900', color: '#fff', fontFamily: 'monospace' }}>{data.pH.toFixed(1)}</div>
              <div style={{ fontSize: '8px', color: 'rgba(255,255,255,0.8)', fontWeight: '700' }}>pH</div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', borderBottom: '1px solid #F0F0F0', backgroundColor: '#FAFAFA' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ flex: 1, padding: '12px 4px', fontSize: '11px', fontWeight: '700', border: 'none', cursor: 'pointer', backgroundColor: 'transparent', color: activeTab === t.id ? '#6366F1' : '#9CA3AF', borderBottom: activeTab === t.id ? '2px solid #6366F1' : '2px solid transparent' }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px 24px', minHeight: '120px' }}>
          {activeTab === 'info' && (
            <div>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '4px' }}>Senyawa Kimia Dominan</div>
                <div style={{ fontFamily: 'monospace', fontSize: '14px', fontWeight: '800', color: '#6366F1', backgroundColor: '#EEF2FF', padding: '8px 12px', borderRadius: '8px', display: 'inline-block' }}>
                  {data.senyawa}
                </div>
              </div>
              <div>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', marginBottom: '6px' }}>Posisi Indikator pH</div>
                <div style={{ position: 'relative', height: '12px', borderRadius: '6px', background: 'linear-gradient(to right, #EF4444, #F97316, #EAB308, #22C55E, #3B82F6, #8B5CF6)' }}>
                  <div style={{ position: 'absolute', top: '50%', left: `${(data.pH/14)*100}%`, transform: 'translate(-50%,-50%)', width: '18px', height: '18px', backgroundColor: '#fff', border: `3px solid ${pHColor}`, borderRadius: '50%' }} />
                </div>
              </div>
            </div>
          )}
          {activeTab === 'hipotesis' && (
            <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#92400E', marginBottom: '4px' }}>Dugaan Ilmiah (LKPD)</div>
              <p style={{ fontSize: '13px', color: '#78350F', margin: 0, fontStyle: 'italic' }}>"{data.hipotesis}"</p>
            </div>
          )}
          {activeTab === 'dampak' && (
            <div style={{ backgroundColor: data.aman ? '#F0FDF4' : '#FEF2F2', border: `1px solid ${data.aman ? '#A7F3D0' : '#FECACA'}`, borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: data.aman ? '#065F46' : '#991B1B', marginBottom: '4px' }}>Dampak Anatomi Organ</div>
              <p style={{ fontSize: '13px', color: data.aman ? '#047857' : '#B91C1C', margin: 0 }}>{data.dampak}</p>
            </div>
          )}
        </div>

        <div style={{ padding: '0 24px 20px', display: 'flex', gap: '8px' }}>
          <button onClick={onClose} style={{ flex: 1, padding: '12px', backgroundColor: '#F3F4F6', color: '#374151', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }}>
            Batal
          </button>
          <button onClick={onTuang} style={{ flex: 2, padding: '12px', background: 'linear-gradient(135deg, #6366F1, #7C3AED)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.3)' }}>
            Tuang ke Tabung ⚗️
          </button>
        </div>
      </div>
    </div>
  );
}

function HasilCampuranPopup({ bahanList, pH, warna, onClose, suaraAktif }: {
  bahanList: string[]; pH: number; warna: string; onClose: () => void; suaraAktif: boolean;
}) {
  const aman = bahanList.map(n => DAFTAR_BAHAN[n]).every(d => d?.aman);
  const k = pHKesimpulan(pH, aman);

  useEffect(() => {
    if (suaraAktif) {
      bicara(`Hasil reaksi kimia selesai. Tingkat keasaman akhir berada pada skala ${pH.toFixed(1)}.`);
    }
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      <div style={{ backgroundColor: '#fff', borderRadius: '24px', width: '100%', maxWidth: '440px', overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ padding: '24px', background: `linear-gradient(135deg, ${warna}44, ${warna}11)`, borderBottom: '1px solid #F0F0F0', textAlign: 'center' }}>
          <div style={{ fontSize: '36px' }}>🧪</div>
          <div style={{ fontSize: '18px', fontWeight: '900', color: '#111', marginTop: '6px' }}>
            {bahanList.map(n => DAFTAR_BAHAN[n]?.icon).join(' + ')}
          </div>
          <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '2px' }}>{bahanList.join(' + ')}</div>
        </div>

        <div style={{ padding: '20px 24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase' }}>pH Akhir Reaksi</div>
            <div style={{ fontSize: '48px', fontWeight: '900', color: pH < 4.5 ? '#EF4444' : '#10B981', fontFamily: 'monospace' }}>{pH.toFixed(1)}</div>
          </div>

          <div style={{ backgroundColor: k.bg, border: `1px solid ${k.warna}40`, borderRadius: '12px', padding: '12px', marginBottom: '16px' }}>
            <p style={{ fontSize: '13px', fontWeight: '700', color: k.warna, margin: 0, textAlign: 'center' }}>{k.teks}</p>
          </div>

          {/* Integrasi Visualisasi Organ di dalam Hasil Akhir */}
          <VisualisasiOrgan bahanList={bahanList} pH={pH} />
        </div>

        <div style={{ padding: '0 24px 20px' }}>
          <button onClick={onClose} style={{ width: '100%', padding: '13px', backgroundColor: '#6366F1', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer' }}>
            Lanjutkan Eksperimen
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LabSimulator() {
  const [mode, setMode] = useState<'camera' | 'dragdrop'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [aiPrediction, setAiPrediction] = useState('Arahkan kartu ke kamera...');
  const [suaraAktif, setSuaraAktif] = useState(true);

  const [feedbackData, setFeedbackData] = useState<FeedbackData | null>(null);
  const [showHasilCampuran, setShowHasilCampuran] = useState(false);
  const [kandidatUntukTuang, setKandidatUntukTuang] = useState<string | null>(null);

  const [bahanList, setBahanList] = useState<string[]>([]);
  const [warnaCampuran, setWarnaCampuran] = useState('#BAE6FD');
  const [pHCampuran, setPHCampuran] = useState(7.0);
  const [isBubbling, setIsBubbling] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const modelRef = useRef<tmImage.CustomMobileNet | null>(null);
  const animRef = useRef<number | null>(null);
  
  // Ref kunci untuk mengatasi bug salah angkat kartu bertubi-tubi
  const lastScannedRef = useRef<string | null>(null);
  const isPopupOpenRef = useRef<boolean>(false);
  const bahanListRef = useRef<string[]>([]);

  const MAX = 3;
  const isEmpty = bahanList.length === 0;
  const isFull = bahanList.length >= MAX;

  useEffect(() => { 
    isPopupOpenRef.current = !!feedbackData || showHasilCampuran; 
  }, [feedbackData, showHasilCampuran]);

  useEffect(() => { 
    bahanListRef.current = bahanList; 
  }, [bahanList]);

  useEffect(() => {
    if (!bahanList.length) { setWarnaCampuran('#BAE6FD'); setPHCampuran(7.0); return; }
    const data = bahanList.map(n => DAFTAR_BAHAN[n]).filter(Boolean);
    setWarnaCampuran(campurWarna(data.map(d => d.warnaHex)));
    setPHCampuran(hitungPH(data.map(d => d.pH)));
  }, [bahanList]);

  useEffect(() => {
    async function load() {
      try {
        await tf.ready();
        modelRef.current = await tmImage.load(`${MODEL_URL}model.json`, `${MODEL_URL}metadata.json`);
        setModelLoaded(true);
      } catch { setCameraError("Model AI gagal dimuat."); }
    }
    load();
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  const loopAI = useCallback(async () => {
    if (!videoRef.current || !modelRef.current || !streamRef.current) return;
    try {
      // Hanya prediksi jika popup sedang tertutup dan tabung reaksi belum penuh
      if (videoRef.current.readyState === 4 && !isPopupOpenRef.current && {bahanListRef}.current.length < MAX) {
        const preds = await modelRef.current.predict(videoRef.current);
        let best = 0, label = 'Kosong';
        preds.forEach(p => { if (p.probability > best) { best = p.probability; label = p.className; } });
        
        if (best > 0.85 && label !== 'Kosong') {
          setAiPrediction(`${label} (${Math.round(best * 100)}%)`);
          
          // Mencegah trigger berulang jika kartu yang diangkat masih sama dengan scan terakhir
          if (lastScannedRef.current !== label && !bahanListRef.current.includes(label)) {
            const d = DAFTAR_BAHAN[label];
            if (d) {
              lastScannedRef.current = label; // Kunci label kartu ini
              setFeedbackData({ 
                bahan: label, pH: d.pH, jenisZat: d.jenisZat, 
                senyawa: d.senyawaDominan, dampak: d.dampakTubuh, 
                hipotesis: d.hipotesis, aman: d.aman 
              });
              setKandidatUntukTuang(label);
            }
          }
        } else {
          if (label === 'Kosong' || best < 0.5) {
            lastScannedRef.current = null; // Buka kembali kunci jika tidak ada objek
          }
          setAiPrediction('Arahkan kartu ke kamera...');
        }
      }
    } catch (e) { console.error(e); }
    if (streamRef.current && mode === 'camera') animRef.current = requestAnimationFrame(loopAI);
  }, [mode]);

  const aktifkanKamera = async () => {
    setCameraError(null);
    try {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => { if (modelRef.current) loopAI(); }).catch(console.error);
        }
      }, 150);
    } catch { setCameraError('Kamera tidak dapat diakses.'); setCameraActive(false); }
  };

  const matikanKamera = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    lastScannedRef.current = null;
    setAiPrediction('Kamera nonaktif');
  }, []);

  useEffect(() => { if (mode !== 'camera') matikanKamera(); }, [mode, matikanKamera]);

  const tuangkanBahan = (nama: string) => {
    if (bahanList.includes(nama) || isFull) return;
    setIsBubbling(true);
    setTimeout(() => setIsBubbling(false), 800);
    const newList = [...bahanList, nama];
    setBahanList(newList);
    setFeedbackData(null);
    setKandidatUntukTuang(null);
    lastScannedRef.current = null; // Kosongkan kunci setelah dituang
    
    if (suaraAktif) bicara(`${nama} masuk ke dalam larutan.`);
    if (newList.length === MAX) {
      setTimeout(() => setShowHasilCampuran(true), 700);
    }
  };

  const tutupFeedback = () => { 
    setFeedbackData(null); 
    setKandidatUntukTuang(null);
    setTimeout(() => { lastScannedRef.current = null; }, 1000); // Jeda pengaktifan scanner pasca tutup pop-up
  };

  const resetSimulasi = () => {
    setBahanList([]); setIsBubbling(false); setFeedbackData(null);
    setShowHasilCampuran(false); setKandidatUntukTuang(null);
    lastScannedRef.current = null;
    if (suaraAktif) bicara('Laboratorium dibersihkan.');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const zat = e.dataTransfer.getData('text/plain');
    if (!zat || bahanList.includes(zat) || isFull) return;
    const d = DAFTAR_BAHAN[zat];
    if (d) { 
      setFeedbackData({ bahan: zat, pH: d.pH, jenisZat: d.jenisZat, senyawa: d.senyawaDominan, dampak: d.dampakTubuh, hipotesis: d.hipotesis, aman: d.aman }); 
      setKandidatUntukTuang(zat); 
    }
  };

  const liquidH = isEmpty ? 0 : Math.min(28 + bahanList.length * 20, 82);
  const aman = bahanList.map(n => DAFTAR_BAHAN[n]).every(d => d?.aman);
  const k = pHKesimpulan(pHCampuran, aman);
  const pHColor = pHCampuran < 4.5 ? '#EF4444' : pHCampuran > 7.5 ? '#3B82F6' : '#10B981';

  return (
    <div style={{ width: '100%', fontFamily: "system-ui, sans-serif", backgroundColor: '#fff', padding: '10px' }}>

      {feedbackData && kandidatUntukTuang && (
        <FeedbackPopup data={feedbackData} suaraAktif={suaraAktif} onClose={tutupFeedback} onTuang={() => tuangkanBahan(kandidatUntukTuang)} />
      )}

      {showHasilCampuran && (
        <HasilCampuranPopup bahanList={bahanList} pH={pHCampuran} warna={warnaCampuran} suaraAktif={suaraAktif} onClose={() => setShowHasilCampuran(false)} />
      )}

      <div style={{ background: 'linear-gradient(135deg, #F8F9FF, #EEF2FF)', border: '1px solid #E0E7FF', borderRadius: '16px', padding: '16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <div style={{ fontSize: '16px', fontWeight: '900', color: '#111' }}>Lab Inovasi Sains VIREXA (CIRVIA)</div>
            <div style={{ fontSize: '11px', color: '#6B7280' }}>Pindai Senyawa Kimia & Prediksi Kerusakan Organ Tubuh Manusia</div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => { setSuaraAktif(v => !v); window.speechSynthesis?.cancel(); }} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: suaraAktif ? '#EEF2FF' : '#FFF', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}>
              {suaraAktif ? '🔊 Audio Aktif' : '🔇 Audio Mati'}
            </button>
            {(['camera','dragdrop'] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', border: mode === m ? '2px solid #6366F1' : '1px solid #E5E7EB', backgroundColor: mode === m ? '#EEF2FF' : '#fff' }}>
                {m === 'camera' ? 'Kamera AI' : 'Drag & Drop'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        
        {/* KOLOM KIRI: INPUT SENSOR */}
        <div style={{ flex: '1.2', minWidth: '300px', borderRadius: '16px', padding: '16px', border: '1px solid #F0F0F0' }}>
          {mode === 'camera' ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#374151' }}>DETEKSI COMPUTER VISION</span>
                <span style={{ fontSize: '11px', color: '#065F46', fontWeight: '700' }}>{aiPrediction}</span>
              </div>

              <div style={{ backgroundColor: '#0F172A', borderRadius: '12px', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative', marginBottom: '12px' }}>
                {cameraActive ? (
                  <>
                    <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                    <button onClick={matikanKamera} style={{ position: 'absolute', top: '10px', right: '10px', backgroundColor: '#EF4444', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', fontWeight: '700', cursor: 'pointer' }}>
                      Nonaktifkan Kamera
                    </button>
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <p style={{ color: '#94A3B8', fontSize: '12px', marginBottom: '10px' }}>Gunakan webcam untuk memindai kartu reagen fisik produk.</p>
                    <button onClick={aktifkanKamera} style={{ backgroundColor: '#6366F1', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>
                      Buka Scanner Kamera
                    </button>
                  </div>
                )}
              </div>

              <div style={{ padding: '10px', backgroundColor: '#F8F9FF', borderRadius: '10px' }}>
                <div style={{ fontSize: '10px', fontWeight: '700', color: '#6366F1', marginBottom: '6px' }}>FAKULTATIF / SIMULASI KLIK MANUAL</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {Object.entries(DAFTAR_BAHAN).map(([nama, d]) => (
                    <button key={nama} disabled={bahanList.includes(nama) || isFull} onClick={() => { setFeedbackData({ bahan: nama, pH: d.pH, jenisZat: d.jenisZat, senyawa: d.senyawaDominan, dampak: d.dampakTubuh, hipotesis: d.hipotesis, aman: d.aman }); setKandidatUntukTuang(nama); }} style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '6px', cursor: 'pointer', backgroundColor: bahanList.includes(nama) ? '#E5E7EB' : '#FFF', border: '1px solid #D1D5DB' }}>
                      {d.icon} {nama}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div onDragOver={e => e.preventDefault()} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {Object.entries(DAFTAR_BAHAN).map(([nama, data]) => (
                <div key={nama} draggable={!bahanList.includes(nama) && !isFull} onDragStart={e => e.dataTransfer.setData('text/plain', nama)} onClick={() => { if (!bahanList.includes(nama) && !isFull) { setFeedbackData({ bahan: nama, pH: data.pH, jenisZat: data.jenisZat, senyawa: data.senyawaDominan, dampak: data.dampakTubuh, hipotesis: data.hipotesis, aman: data.aman }); setKandidatUntukTuang(nama); } }} style={{ padding: '12px', borderRadius: '10px', textAlign: 'center', border: '2px dashed #6366F1', backgroundColor: '#F0F4FF', cursor: 'grab' }}>
                  <div style={{ fontSize: '20px' }}>{data.icon}</div>
                  <div style={{ fontWeight: '700', fontSize: '12px' }}>{nama}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* KOLOM KANAN: TABUNG REAKSI & PENGAMATAN ORGAN */}
        <div style={{ flex: '1', minWidth: '280px', borderRadius: '16px', padding: '16px', border: '1px solid #F0F0F0', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '11px', fontWeight: '700', color: '#374151' }}>TABUNG REAKSI</span>
            <button onClick={resetSimulasi} style={{ fontSize: '11px', color: '#EF4444', background: 'none', border: 'none', cursor: 'pointer', fontWeight: '700' }}>✕ Reset</button>
          </div>

          <div onDragOver={e => e.preventDefault()} onDrop={handleDrop} style={{ flex: 1, backgroundColor: '#F8FAFF', border: '1px dashed #CBD5E1', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', minHeight: '220px', position: 'relative' }}>
            
            {/* Liquid SVG */}
            <div style={{ position: 'relative' }}>
              <svg width="80" height="160" viewBox="0 0 110 220" fill="none">
                <defs>
                  <clipPath id="clipTubing"><path d="M20 10 L20 155 Q20 195 55 195 Q90 195 90 155 L90 10 Z"/></clipPath>
                </defs>
                <path d="M20 10 L20 155 Q20 195 55 195 Q90 195 90 155 L90 10 Z" fill="rgba(240,245,255,0.2)" stroke="#94A3B8" strokeWidth="3"/>
                <g clipPath="url(#clipTubing)">
                  <rect x="20" y={195-(175*liquidH/100)} width="70" height={175*liquidH/100} fill={warnaCampuran} style={{ transition: 'all 0.5s ease' }}/>
                </g>
                <rect x="16" y="6" width="78" height="10" rx="5" fill="#CBD5E1"/>
              </svg>
            </div>

            <div style={{ marginTop: '10px', fontSize: '11px', fontWeight: '700' }}>
              {isEmpty ? 'Cairan Kosong' : `${bahanList.length}/${MAX} Zat Terlarut`}
            </div>
          </div>

          {/* Indikator pH Campuran */}
          <div style={{ marginTop: '12px', padding: '10px', border: '1px solid #F0F0F0', borderRadius: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
              <span>Nilai pH Campuran:</span>
              <span style={{ fontWeight: '900', color: pHColor }}>{isEmpty ? '7.0' : pHCampuran.toFixed(1)}</span>
            </div>
            <div style={{ position: 'relative', height: '6px', backgroundColor: '#E5E7EB', borderRadius: '3px' }}>
              <div style={{ position: 'absolute', top: '50%', left: `${(pHCampuran/14)*100}%`, transform: 'translate(-50%,-50%)', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: pHColor }} />
            </div>
          </div>

          {/* MENAMPILKAN VISUALISASI AKTIVITAS ORGAN DI PANEL KANAN SECARA LIVE */}
          <VisualisasiOrgan bahanList={bahanList} pH={pHCampuran} />
        </div>

      </div>
    </div>
  );
}