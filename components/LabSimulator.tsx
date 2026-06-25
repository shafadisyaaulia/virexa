"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, RefreshCw, Beaker, ArrowRight, User, Brain, Award, FileText, Trash2 } from 'lucide-react';
import * as tf from '@tensorflow/tfjs';
import * as tmImage from '@teachablemachine/image';
import VisualisasiOrgan from './VisualisasiOrgan'; 

const MODEL_URL = "https://teachablemachine.withgoogle.com/models/zgMrK9Ovj/";

const DAFTAR_BAHAN = {
  'Susu Sapi':       { nama: 'Susu Sapi',        warnaHex: '#F3F4F6', pH: 6.6, aman: true,  icon: '🥛', jenisZat: 'Hampir Netral', senyawaDominan: 'Kasein, Laktosa, Ca²⁺', dampakTubuh: 'Aman dikonsumsi.', warnaCampuran: 'rgba(243,244,246,0.95)', hipotesis: 'pH susu ≈ 6.6 karena mengandung asam laktat ringan.' },
  'Cuka Apel':       { nama: 'Cuka Apel',        warnaHex: '#F59E0B', pH: 3.2, aman: false, icon: '🍎', jenisZat: 'Asam Kuat',    senyawaDominan: 'CH₃COOH (Asam Asetat)', dampakTubuh: 'Merusak email gigi dan lambung.', warnaCampuran: 'rgba(245,158,11,0.7)', hipotesis: 'pH cuka ≈ 3.2 karena asam asetat melepas banyak ion H⁺.' },
  'Minuman Cola':    { nama: 'Minuman Cola',      warnaHex: '#7F1D1D', pH: 2.5, aman: false, icon: '🥤', jenisZat: 'Asam Sangat Kuat', senyawaDominan: 'H₃PO₄ + CO₂', dampakTubuh: 'Merangsang asam lambung tinggi.', warnaCampuran: 'rgba(127,29,29,0.75)', hipotesis: 'pH cola ≈ 2.5 karena adanya asam fosfat.' },
  'Yogurt':        { nama: 'Yogurt Fermentasi', warnaHex: '#FEF3C7', pH: 4.0, aman: true,  icon: '🍦', jenisZat: 'Asam Sedang',  senyawaDominan: 'Asam Laktat', dampakTubuh: 'Probiotik baik untuk usus.', warnaCampuran: 'rgba(254,243,199,0.9)', hipotesis: 'pH yogurt ≈ 4.0 akibat fermentasi bakteri.' },
  'Air Kelapa':    { nama: 'Air Kelapa',        warnaHex: '#D1FAE5', pH: 6.2, aman: true,  icon: '🥥', jenisZat: 'Hampir Netral', senyawaDominan: 'Elektrolit K⁺, Na⁺', dampakTubuh: 'Menghidrasi cairan tubuh.', warnaCampuran: 'rgba(209,250,229,0.85)', hipotesis: 'pH air kelapa netral karena kaya mineral alkali.' },
  'Air Murni':     { nama: 'Air Murni',         warnaHex: '#BAE6FD', pH: 7.0, aman: true,  icon: '💧', jenisZat: 'Netral',        senyawaDominan: 'H₂O', dampakTubuh: 'Sangat aman bagi ginjal.', warnaCampuran: 'rgba(186,230,253,0.7)', hipotesis: 'pH air murni = 7.0 karena ion H⁺ dan OH⁻ seimbang.' },
};

function campurWarna(hexColors) {
  if (!hexColors.length) return '#BAE6FD';
  const p = (h) => ({ r: parseInt(h.slice(1,3),16), g: parseInt(h.slice(3,5),16), b: parseInt(h.slice(5,7),16) });
  const s = hexColors.map(p).reduce((a,c)=>({r:a.r+c.r,g:a.g+c.g,b:a.b+c.b}),{r:0,g:0,b:0});
  const n = hexColors.length;
  const h = (v) => Math.round(v/n).toString(16).padStart(2,'0');
  return `#${h(s.r)}${h(s.g)}${h(s.b)}`;
}

function hitungPH(pHList) {
  if (!pHList.length) return 7;
  return pHList.reduce((a,b)=>a+b,0)/pHList.length;
}

const SOAL_ASAM = [
  { q: "Senyawa dominan apa yang menyebabkan cuka apel bersifat asam kuat?", a: ["CH3COOH (Asam Asetat)", "H2O", "Ca2+"], c: 0 },
  { q: "Mengapa minuman cola memiliki kadar keasaman ekstrem mencapai pH 2.5?", a: ["Mengandung kasein", "Mengandung Asam Fosfat (H3PO4)", "Bersifat basa"], c: 1 }
];

const SOAL_BASA = [
  { q: "Kandungan mineral apa pada air kelapa yang menjaga keseimbangan elektrolit?", a: ["Kation Kalium (K+) & Magnesium", "Asam Asetat", "Zat Besi Karat"], c: 0 },
  { q: "Berapakah nilai pH air murni yang seimbang sempurna?", a: ["pH 2.5", "pH 4.0", "pH 7.0"], c: 2 }
];

export default function LabSimulator() {
  const [step, setStep] = useState(1); 
  const [siswaNama, setSiswaNama] = useState('');
  const [siswaKelas, setSiswaKelas] = useState('');
  const [materiPilihan, setMateriPilihan] = useState(null);
  const [materiSelesai, setMateriSelesai] = useState({ asam: false, basa: false });
  const [jawabanKuis, setJawabanKuis] = useState({});
  const [skorPretest, setSkorPretest] = useState(null);
  const [jawabanLKPD, setJawabanLKPD] = useState({ analisis: '', kesimpulan: '' });

  // --- STATE SIMULATOR PRAKTIKUM ---
  const [mode, setMode] = useState('camera'); 
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [aiPrediction, setAiPrediction] = useState('Arahkan kartu...');
  const [bahanList, setBahanList] = useState([]);
  const [warnaCampuran, setWarnaCampuran] = useState('#BAE6FD');
  const [pHCampuran, setPHCampuran] = useState(7.0);
  const [feedbackData, setFeedbackData] = useState(null);
  const [showHasilCampuran, setShowHasilCampuran] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const modelRef = useRef(null);
  const animRef = useRef(null);
  const lastScannedRef = useRef(null);

  const MAX = 3;

  useEffect(() => {
    if (!bahanList.length) { setWarnaCampuran('#BAE6FD'); setPHCampuran(7.0); return; }
    const data = bahanList.map(n => DAFTAR_BAHAN[n]).filter(Boolean);
    setWarnaCampuran(campurWarna(data.map(d => d.warnaHex)));
    setPHCampuran(hitungPH(data.map(d => d.pH)));
  }, [bahanList]);

  useEffect(() => {
    async function loadModel() {
      try {
        await tf.ready();
        modelRef.current = await tmImage.load(`${MODEL_URL}model.json`, `${MODEL_URL}metadata.json`);
      } catch (e) { console.error("Model AI gagal dimuat", e); }
    }
    loadModel();
  }, []);

  const loopAI = useCallback(async () => {
    if (!videoRef.current || !modelRef.current || !streamRef.current) return;
    try {
      if (videoRef.current.readyState === 4 && !feedbackData && !showHasilCampuran && bahanList.length < MAX) {
        const preds = await modelRef.current.predict(videoRef.current);
        if (!preds || preds.length === 0) return;

        let best = 0, label = 'Kosong';
        preds.forEach((p) => { if (p.probability > best) { best = p.probability; label = p.className; } });

        if (best > 0.85 && label !== 'Kosong') {
          let targetKey = label;
          if (label.toLowerCase().includes('soda') || label.toLowerCase().includes('cola')) {
            targetKey = 'Minuman Cola';
          }

          setAiPrediction(`${targetKey} (${Math.round(best * 100)}%)`);

          if (lastScannedRef.current !== targetKey && !bahanList.includes(targetKey)) {
            const d = DAFTAR_BAHAN[targetKey];
            if (d) {
              lastScannedRef.current = targetKey;
              setFeedbackData({ bahan: targetKey, pH: d.pH, jenisZat: d.jenisZat, senyawa: d.senyawaDominan, dampak: d.dampakTubuh, hipotesis: d.hipotesis, aman: d.aman });
            }
          }
        } else {
          if (label === 'Kosong' || best < 0.5) lastScannedRef.current = null;
          setAiPrediction('Arahkan kartu ke kamera...');
        }
      }
    } catch (e) { console.error(e); }
    if (streamRef.current && mode === 'camera') animRef.current = requestAnimationFrame(loopAI);
  }, [mode, feedbackData, showHasilCampuran, bahanList]);

  const aktifkanKamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().then(() => loopAI()).catch(console.error);
        }
      }, 150);
    } catch { setCameraError('Kamera tidak bisa diakses.'); }
  };

  const matikanKamera = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setCameraActive(false);
  };

  const tuangkanBahan = (nama) => {
    const newList = [...bahanList, nama];
    setBahanList(newList);
    setFeedbackData(null);
    lastScannedRef.current = null;
    if (newList.length === MAX) setShowHasilCampuran(true);
  };

  const resetTabungReaksi = () => {
    setBahanList([]);
    setWarnaCampuran('#BAE6FD');
    setPHCampuran(7.0);
    setShowHasilCampuran(false);
    setFeedbackData(null);
    lastScannedRef.current = null;
  };

  const handleDragStart = (e, namaBahan) => {
    e.dataTransfer.setData("text/plain", namaBahan);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const namaBahan = e.dataTransfer.getData("text/plain");
    if (namaBahan && DAFTAR_BAHAN[namaBahan] && !bahanList.includes(namaBahan) && bahanList.length < MAX) {
      const d = DAFTAR_BAHAN[namaBahan];
      setFeedbackData({ bahan: namaBahan, pH: d.pH, jenisZat: d.jenisZat, senyawa: d.senyawaDominan, dampak: d.dampakTubuh, hipotesis: d.hipotesis, aman: d.aman });
    }
  };

  return (
    <div style={{ maxWidth: '1050px', margin: '0 auto', fontFamily: 'system-ui', padding: '20px', color: '#1E293B', backgroundColor: '#FAFAFA', borderRadius: '16px' }}>
      
      {/* HEADER NAVBAR DENGAN LOGO VIREXA */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '30px', backgroundColor: '#FFF', padding: '12px 20px', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', flexWrap: 'wrap', gap: '16px' }}>
        {/* Sisi Kiri: Logo Component */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src="REAC3VISION.png" 
            alt="VIREXA Logo" 
            style={{ height: '55px', width: 'auto', objectFit: 'contain' }} 
          />
        </div>

        {/* Sisi Kanan: Progress Steps Indicator */}
        <div style={{ display: 'flex', gap: '16px', fontSize: '12px', fontWeight: 'bold' }}>
          {["Identitas", "Pre-Test", "Materi & Kuis", "Virtual Lab", "Isi LKPD", "Post-Test"].map((name, idx) => (
            <div key={idx} style={{ color: step === idx + 1 ? '#4F46E5' : '#94A3B8', borderBottom: step === idx + 1 ? '3px solid #4F46E5' : 'none', paddingBottom: '6px', transition: 'all 0.2s' }}>
              {idx + 1}. {name}
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: IDENTITAS */}
      {step === 1 && (
        <div style={{ textAlign: 'center', padding: '50px 20px', backgroundColor: '#FFF', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
          <User size={56} style={{ color: '#4F46E5', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '24px', fontWeight: '800', margin: '0 0 8px' }}>Gerbang Identitas Platform VIREXA</h2>
          <p style={{ color: '#64748B', marginBottom: '32px' }}>Silakan masukkan nama dan kelasmu sebelum mengakses menu laboratorium utama.</p>
          <div style={{ maxWidth: '320px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <input type="text" placeholder="Masukkan Nama Lengkap" value={siswaNama} onChange={(e) => setSiswaNama(e.target.value)} style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px' }} />
            <input type="text" placeholder="Masukkan Kelas (contoh: IX-A)" value={siswaKelas} onChange={(e) => setSiswaKelas(e.target.value)} style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', marginBottom: '12px' }} />
            <button disabled={!siswaNama || !siswaKelas} onClick={() => setStep(2)} style={{ backgroundColor: '#4F46E5', color: 'white', padding: '12px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', opacity: (!siswaNama || !siswaKelas) ? 0.6 : 1 }}>Masuk Menu Utama</button>
          </div>
        </div>
      )}

      {/* STEP 2: PRETEST */}
      {step === 2 && (
        <div style={{ backgroundColor: '#FFF', padding: '32px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Brain size={40} style={{ color: '#4F46E5' }} />
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>Langkah 2: Pre-Test Kemampuan Awal</h3>
              <p style={{ margin: 0, color: '#64748B', fontSize: '13px' }}>Evaluasi awal penentuan kompetensi pemahaman sebelum aktivitas praktikum.</p>
            </div>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '20px 0' }} />
          <div style={{ margin: '20px 0', padding: '20px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
            <p style={{ fontWeight: 'bold', margin: '0 0 12px', fontSize: '15px' }}>1. Larutan yang memiliki tingkat derajat keasaman (pH) di bawah nilai 7.0 secara ilmiah diklasifikasikan sebagai zat?</p>
            {["Asam", "Basa", "Netral"].map((opt, i) => (
              <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '10px 0', cursor: 'pointer', fontSize: '14px' }}>
                <input type="radio" name="pre1" onChange={() => setSkorPretest(100)} /> {opt}
              </label>
            ))}
          </div>
          <button onClick={() => setStep(3)} style={{ backgroundColor: '#4F46E5', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Simpan Jawaban & Lanjut</button>
        </div>
      )}

      {/* STEP 3: MATERI INTERAKTIF & KUIS PARSIAL */}
      {step === 3 && (
        <div style={{ backgroundColor: '#FFF', padding: '32px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>Langkah 3: Jalur Belajar Asam & Basa Klasikal</h3>
              <p style={{ margin: 0, color: '#64748B', fontSize: '13px' }}>Silakan pilih menu pembahasan bersama Guru. Selesaikan kuis pengulangan di setiap akhir materi.</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '20px', margin: '24px 0' }}>
            <div onClick={() => setMateriPilihan('asam')} style={{ flex: 1, padding: '24px', borderRadius: '16px', border: materiPilihan === 'asam' ? '2px solid #EF4444' : '1px solid #FCA5A5', backgroundColor: '#FEF2F2', cursor: 'pointer' }}>
              <h4 style={{ margin: '0 0 6px', color: '#991B1B' }}>🔴 Menu Materi Asam (Sisi Kiri)</h4>
              <p style={{ fontSize: '13px', margin: 0, color: '#7F1D1D' }}>Pembahasan karakteristik cuka apel, cola, yogurt, serta efek destruksi dinding gastrointestinal lambung.</p>
              {materiSelesai.asam && <div style={{ color: '#166534', fontWeight: 'bold', fontSize: '13px', marginTop: '12px' }}>✅ Selesai + Kuis Asam</div>}
            </div>
            
            <div onClick={() => setMateriPilihan('basa')} style={{ flex: 1, padding: '24px', borderRadius: '16px', border: materiPilihan === 'basa' ? '2px solid #3B82F6' : '1px solid #93C5FD', backgroundColor: '#EFF6FF', cursor: 'pointer' }}>
              <h4 style={{ margin: '0 0 6px', color: '#1E40AF' }}>🔵 Menu Materi Basa & Netral (Sisi Kanan)</h4>
              <p style={{ fontSize: '13px', margin: 0, color: '#1E3A8A' }}>Pembahasan mineral air kelapa, air murni, sediaan alkali, serta sistem netralisasi regulasi filtrasi urin ginjal.</p>
              {materiSelesai.basa && <div style={{ color: '#166534', fontWeight: 'bold', fontSize: '13px', marginTop: '12px' }}>✅ Selesai + Kuis Basa</div>}
            </div>
          </div>

          {materiPilihan && (
            <div style={{ border: '1px solid #CBD5E1', padding: '24px', borderRadius: '16px', backgroundColor: '#F8FAFC' }}>
              <h5 style={{ textTransform: 'uppercase', color: '#4F46E5', margin: '0 0 6px', fontSize: '14px', fontWeight: 'bold' }}>Fokus Pembelajaran Aktif: {materiPilihan}</h5>
              
              <div style={{ backgroundColor: '#FFF', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '12px', color: '#0F172A' }}>🧪 Pengulangan Soal Singkat Materi {materiPilihan}:</div>
                {(materiPilihan === 'asam' ? SOAL_ASAM : SOAL_BASA).map((item, sIdx) => (
                  <div key={sIdx} style={{ marginBottom: '18px', fontSize: '14px' }}>
                    <p style={{ fontWeight: 'bold', margin: '0 0 8px', color: '#334155' }}>{sIdx + 1}. {item.q}</p>
                    {item.a.map((opt, oIdx) => (
                      <label key={oIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '6px 0', marginLeft: '12px', cursor: 'pointer' }}>
                        <input type="radio" name={`q_${materiPilihan}_${sIdx}`} onChange={() => setJawabanKuis(v => ({...v, [`${materiPilihan}_${sIdx}`]: oIdx}))} /> {opt}
                      </label>
                    ))}
                  </div>
                ))}
                <button onClick={() => {
                  setMateriSelesai(v => ({ ...v, [materiPilihan]: true }));
                  setMateriPilihan(null);
                }} style={{ backgroundColor: '#10B981', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}>
                  Kunci & Selesaikan Kuis {materiPilihan}
                </button>
              </div>
            </div>
          )}

          {materiSelesai.asam && materiSelesai.basa ? (
            <div style={{ marginTop: '32px', textAlign: 'center', backgroundColor: '#ECFDF5', padding: '20px', borderRadius: '16px', border: '1px solid #A7F3D0' }}>
              <p style={{ color: '#065F46', fontWeight: 'bold', margin: '0 0 14px', fontSize: '15px' }}>🎉 Bagus! Seluruh materi paparan dan kuis ringkas valid selesai dibahas.</p>
              <button onClick={() => setStep(4)} style={{ backgroundColor: '#4F46E5', color: 'white', padding: '14px 28px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>Masuk Ruang Praktikum Virtual <ArrowRight size={16} /></button>
            </div>
          ) : (
            <p style={{ fontSize: '12px', color: '#94A3B8', textAlign: 'center', marginTop: '20px', marginBottom: 0 }}>*Kedua menu navigasi materi (Asam & Basa) wajib ditinjau dan dikunci kuisnya bersama Guru.</p>
          )}
        </div>
      )}

      {/* STEP 4: LABORATORIUM VIRTUAL */}
      {step === 4 && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>Langkah 4: Meja Eksperimen Imersif VIREXA</h3>
              <p style={{ margin: 0, color: '#64748B', fontSize: '13px' }}>Scan kartu marker reagen dengan AI, atau gunakan interaksi seret (drag and drop) bahan ke tabung reaksi.</p>
            </div>
            <button onClick={() => setStep(5)} style={{ backgroundColor: '#10B981', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Selesai Praktikum & Isi LKPD 📝</button>
          </div>

          {/* PREMIUM CARDS MODAL INTERACTIVE */}
          {feedbackData && (
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.7)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '24px', maxWidth: '440px', width: '100%', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '36px', backgroundColor: '#F1F5F9', padding: '10px', borderRadius: '16px' }}>{DAFTAR_BAHAN[feedbackData.bahan]?.icon}</div>
                  <div>
                    <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 'bold', color: '#4F46E5', backgroundColor: '#EEF2FF', padding: '2px 8px', borderRadius: '4px' }}>Zat Teranalisis AI</span>
                    <h4 style={{ margin: '4px 0 0', fontSize: '20px', fontWeight: '800', color: '#0F172A' }}>{feedbackData.bahan}</h4>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', margin: '20px 0' }}>
                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>SKALA pH INDIKATOR</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: feedbackData.aman ? '#059669' : '#DC2626', marginTop: '2px' }}>{feedbackData.pH} ({feedbackData.jenisZat})</div>
                  </div>
                  <div style={{ backgroundColor: '#F8FAFC', padding: '12px', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: '600' }}>SENYAWA DOMINAN</div>
                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', marginTop: '4px' }}>{feedbackData.senyawa}</div>
                  </div>
                </div>

                <div style={{ backgroundColor: '#FFFBEB', padding: '12px 16px', borderRadius: '12px', border: '1px solid #FEF3C7', fontSize: '13px', marginBottom: '24px' }}>
                  <strong style={{ color: '#D97706', display: 'block', marginBottom: '2px' }}>💡 Karakterisasi Hipotesis:</strong>
                  {feedbackData.hipotesis}
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => { setFeedbackData(null); lastScannedRef.current = null; }} style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: '#FFF', color: '#64748B', fontWeight: '600', cursor: 'pointer' }}>Batal</button>
                  <button onClick={() => tuangkanBahan(feedbackData.bahan)} style={{ flex: 2, padding: '12px', backgroundColor: '#4F46E5', color: 'white', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>Tuangkan ke Tabung Reaksi ⚗️</button>
                </div>
              </div>
            </div>
          )}

          {/* MODAL HASIL CAMPURAN REAKSI */}
          {showHasilCampuran && (
            <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <div style={{ backgroundColor: 'white', padding: '32px', borderRadius: '24px', maxWidth: '480px', width: '100%', boxShadow: '0 25px 50px -12 rgba(0,0,0,0.25)' }}>
                <h3 style={{ textAlign: 'center', margin: '0 0 4px', fontWeight: '800', fontSize: '22px' }}>🧪 Hasil Reaksi Netralisasi Campuran</h3>
                <div style={{ backgroundColor: '#EEF2FF', padding: '16px', borderRadius: '16px', textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '11px', color: '#4F46E5', fontWeight: 'bold' }}>RATA-RATA DERAJAT pH AKHIR</div>
                  <div style={{ fontSize: '36px', fontWeight: '900', color: '#3730A3' }}>pH {pHCampuran.toFixed(1)}</div>
                </div>
                <VisualisasiOrgan bahanList={bahanList} pH={pHCampuran} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '24px' }}>
                  <button onClick={resetTabungReaksi} style={{ padding: '12px', backgroundColor: '#EF4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><Trash2 size={16}/> Bersihkan Lab</button>
                  <button onClick={() => setShowHasilCampuran(false)} style={{ padding: '12px', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Lihat Meja Lab Kembali</button>
                </div>
              </div>
            </div>
          )}

          {/* MAIN LAB PANEL */}
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1.2', border: '1px solid #E2E8F0', backgroundColor: '#FFF', borderRadius: '16px', padding: '20px' }}>
              <div style={{ display: 'flex', backgroundColor: '#F1F5F9', padding: '4px', borderRadius: '8px', marginBottom: '16px' }}>
                <button onClick={() => { setMode('camera'); resetTabungReaksi(); }} style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: mode === 'camera' ? '#FFF' : 'transparent', color: mode === 'camera' ? '#4F46E5' : '#64748B' }}>📷 Deep Learning Camera AI</button>
                <button onClick={() => { setMode('dragdrop'); matikanKamera(); resetTabungReaksi(); }} style={{ flex: 1, padding: '8px', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px', cursor: 'pointer', backgroundColor: mode === 'dragdrop' ? '#FFF' : 'transparent', color: mode === 'dragdrop' ? '#4F46E5' : '#64748B' }}>🖐️ Interaksi Drag & Drop</button>
              </div>

              {mode === 'camera' ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '11px', fontWeight: 'bold' }}>
                    <span>KLASIFIKASI CITRA MODEL:</span>
                    <span style={{ color: '#4F46E5' }}>{aiPrediction}</span>
                  </div>
                  <div style={{ backgroundColor: '#0F172A', borderRadius: '12px', aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }}>
                    {cameraActive ? (
                      <>
                        <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                        <button onClick={matikanKamera} style={{ position: 'absolute', top: '12px', right: '12px', backgroundColor: '#EF4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', fontSize: '11px', cursor: 'pointer' }}>Matikan Sensor Kamera</button>
                      </>
                    ) : (
                      <div style={{ textAlign: 'center' }}>
                        <Camera size={40} style={{ color: '#64748B', marginBottom: '12px' }} />
                        <button onClick={aktifkanKamera} style={{ backgroundColor: '#4F46E5', color: 'white', padding: '12px 24px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Aktifkan Detektor Kamera AI</button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748B', marginBottom: '8px' }}>RAK UTENSIL REAGEN (SERET LOGO KE TABUNG):</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {Object.entries(DAFTAR_BAHAN).map(([nama, d]) => {
                      const isUsed = bahanList.includes(nama);
                      return (
                        <div key={nama} draggable={!isUsed && bahanList.length < MAX} onDragStart={(e) => handleDragStart(e, nama)} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', borderRadius: '10px', border: '1px dashed #CBD5E1', backgroundColor: isUsed ? '#F1F5F9' : '#FFF', cursor: isUsed ? 'not-allowed' : 'grab', opacity: isUsed ? 0.5 : 1 }}>
                          <span style={{ fontSize: '24px' }}>{d.icon}</span>
                          <div>
                            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#1E293B' }}>{nama}</div>
                            <div style={{ fontSize: '11px', color: '#64748B' }}>pH {d.pH} • {d.jenisZat}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div style={{ flex: '1', border: '1px solid #E2E8F0', backgroundColor: '#FFF', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}><Beaker size={16} color="#4F46E5"/> TABUNG SIMULASI</div>
                  {bahanList.length > 0 && (
                    <button onClick={resetTabungReaksi} style={{ border: 'none', backgroundColor: '#FEF2F2', color: '#EF4444', padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', cursor: 'pointer' }}><RefreshCw size={12}/> Reset Tabung</button>
                  )}
                </div>

                <div onDragOver={handleDragOver} onDrop={handleDrop} style={{ height: '170px', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '2px dashed #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <svg width="60" height="110" viewBox="0 0 110 220">
                    <path d="M20 10 L20 155 Q20 195 55 195 Q90 195 90 155 L90 10 Z" fill="none" stroke="#94A3B8" strokeWidth="5"/>
                    <path d="M22 80 L22 155 Q22 193 55 193 Q88 193 88 155 L88 80 Z" fill={bahanList.length ? warnaCampuran : 'transparent'} />
                  </svg>
                </div>
              </div>
              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '12px' }}>
                <VisualisasiOrgan bahanList={bahanList} pH={pHCampuran} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: ISI LKPD */}
      {step === 5 && (
        <div style={{ backgroundColor: '#FFF', padding: '32px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <FileText size={40} style={{ color: '#4F46E5' }} />
            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>Langkah 5: Validasi LKPD Digital</h3>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '20px 0' }} />
          <div style={{ margin: '20px 0' }}>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>1. Analisis Reaksi Korosif Anatomi Organ:</label>
            <textarea placeholder="Bagaimana dampak zat asam bagi organ dalam?" value={jawabanLKPD.analisis} onChange={e => setJawabanLKPD({...jawabanLKPD, analisis: e.target.value})} style={{ width: '100%', height: '90px', padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
          </div>
          <div style={{ margin: '20px 0' }}>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>2. Kesimpulan Ilmiah Terapan:</label>
            <textarea placeholder="Tuliskan kesimpulan..." value={jawabanLKPD.kesimpulan} onChange={e => setJawabanLKPD({...jawabanLKPD, kesimpulan: e.target.value})} style={{ width: '100%', height: '90px', padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E1' }} />
          </div>
          <button disabled={!jawabanLKPD.analisis || !jawabanLKPD.kesimpulan} onClick={() => setStep(6)} style={{ backgroundColor: '#4F46E5', color: 'white', padding: '14px 28px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', opacity: (!jawabanLKPD.analisis || !jawabanLKPD.kesimpulan) ? 0.5 : 1 }}>Kirim LKPD & Lihat Hasil</button>
        </div>
      )}

      {/* STEP 6: POST TEST FINISH */}
      {step === 6 && (
        <div style={{ textAlign: 'center', padding: '50px 20px', backgroundColor: '#F0FDF4', borderRadius: '16px', border: '1px solid #BBF7D0' }}>
          <Award size={64} style={{ color: '#10B981', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#14532D' }}>Sesi Pembelajaran Selesai!</h2>
          <p style={{ color: '#166534' }}>Selamat {siswaNama}! Data kelas {siswaKelas} berhasil disimpan.</p>
          <button onClick={() => { setStep(1); resetTabungReaksi(); setMateriSelesai({ asam: false, basa: false }); }} style={{ backgroundColor: '#10B981', color: 'white', padding: '14px 28px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Ulangi Sesi</button>
        </div>
      )}

    </div>
  );
}