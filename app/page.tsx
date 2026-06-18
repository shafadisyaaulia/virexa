// app/page.tsx
"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, CheckSquare, Square, FlaskConical, Beaker, Sparkles, Info, AlertTriangle } from 'lucide-react';

export default function Home() {
  const [commitments, setCommitments] = useState({ boraks: false, cola: false, alami: false, edukasi: false });
  const toggleCommitment = (key: keyof typeof commitments) => setCommitments(prev => ({ ...prev, [key]: !prev[key] }));
  const [hoveredBento, setHoveredBento] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const bentoCards = [
    { id: 'asam', emoji: '🍋', title: 'Zat Asam', subtitle: 'pH < 7', desc: 'Jeruk, cola, cuka — rasanya asam dan bisa korosif!', bg: '#FFF0F0', border: '#FECACA', accent: '#EF4444', rotate: '-2deg' },
    { id: 'basa', emoji: '🧼', title: 'Zat Basa', subtitle: 'pH > 7', desc: 'Sabun, soda kue — terasa licin dan pahit.', bg: '#F0FFF4', border: '#A7F3D0', accent: '#10B981', rotate: '1.5deg' },
    { id: 'netral', emoji: '💧', title: 'Netral', subtitle: 'pH = 7', desc: 'Air murni — keseimbangan sempurna H⁺ dan OH⁻.', bg: '#EFF6FF', border: '#BFDBFE', accent: '#3B82F6', rotate: '-1deg' },
  ];

  const dailyItems = [
    { emoji: '🥤', name: 'Cola', ph: 2.5, type: 'asam', color: '#EF4444', bg: '#FFF0F0' },
    { emoji: '🍋', name: 'Jeruk', ph: 2.2, type: 'asam', color: '#F97316', bg: '#FFF7ED' },
    { emoji: '🍦', name: 'Yogurt', ph: 4.0, type: 'asam', color: '#EAB308', bg: '#FEFCE8' },
    { emoji: '🥛', name: 'Susu', ph: 6.6, type: 'netral', color: '#6B7280', bg: '#F9FAFB' },
    { emoji: '💧', name: 'Air', ph: 7.0, type: 'netral', color: '#3B82F6', bg: '#EFF6FF' },
    { emoji: '🥥', name: 'Air Kelapa', ph: 6.2, type: 'netral', color: '#10B981', bg: '#ECFDF5' },
    { emoji: '🧂', name: 'Soda Kue', ph: 8.3, type: 'basa', color: '#8B5CF6', bg: '#F5F3FF' },
    { emoji: '☠️', name: 'Boraks', ph: 9.2, type: 'BERACUN', color: '#DC2626', bg: '#FEF2F2' },
  ];

  const steps = [
    { emoji: '🃏', step: '01', title: 'Ambil Kartu Fisik', desc: 'Pegang kartu bahan (susu, cola, dll) di depan kamera.' },
    { emoji: '🤖', step: '02', title: 'AI Mendeteksi', desc: 'Sistem AI kami langsung mengenali kartu yang kamu tunjukkan.' },
    { emoji: '⚗️', step: '03', title: 'Tuangkan ke Tabung', desc: 'Konfirmasi, dan lihat bahan masuk ke tabung virtual!' },
    { emoji: '🔬', step: '04', title: 'Analisis pH', desc: 'Campurkan hingga 3 bahan dan lihat hasil pH & keamanannya.' },
  ];

  const phBarColors = [
    { pct: 0, color: '#EF4444' }, { pct: 30, color: '#F97316' },
    { pct: 45, color: '#EAB308' }, { pct: 50, color: '#22C55E' },
    { pct: 65, color: '#3B82F6' }, { pct: 85, color: '#8B5CF6' },
    { pct: 100, color: '#A855F7' },
  ];

  const commitList = [
    { key: 'boraks', emoji: '🚫', text: 'Saya akan waspada dan menghindari makanan yang dicurigai mengandung boraks.' },
    { key: 'cola', emoji: '🥤', text: 'Saya akan membatasi minum cola supaya gigi dan lambung tetap sehat.' },
    { key: 'alami', emoji: '🍎', text: 'Saya pilih cemilan asam alami seperti buah dan yogurt secukupnya.' },
    { key: 'edukasi', emoji: '📢', text: 'Saya akan cerita ke teman dan keluarga tentang bahaya boraks.' },
  ];

  return (
    <main style={{ backgroundColor: '#FAFAFA', color: '#111827', minHeight: '100vh', fontFamily: "'Inter', system-ui, -apple-system, sans-serif", overflowX: 'hidden' }}>

      {/* ─── NAVBAR ─── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        backgroundColor: scrolled ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0)',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid #F0F0F0' : '1px solid transparent',
        padding: '0 28px', transition: 'all 0.3s ease'
      }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '64px' }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', background: 'linear-gradient(135deg, #7C3AED, #6366F1)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(99,102,241,0.35)', flexShrink: 0 }}>
              <span style={{ fontSize: '18px' }}>⚗️</span>
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: '900', letterSpacing: '-0.5px', color: '#111827', lineHeight: 1.1 }}>VIREXA</div>
              <div style={{ fontSize: '8px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '2px' }}>LABS · 2026</div>
            </div>
          </div>

          {/* Nav */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {[['#materi', 'Materi'], ['#cara-main', 'Cara Main'], ['#komitmen', 'Komitmen']].map(([href, label]) => (
              <a key={label} href={href} style={{ fontSize: '13px', fontWeight: '600', color: '#6B7280', textDecoration: 'none', padding: '6px 12px', borderRadius: '8px', transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#F3F4F6'; e.currentTarget.style.color = '#111827'; }}
                onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#6B7280'; }}
              >{label}</a>
            ))}
            <Link href="/simulation" style={{ textDecoration: 'none', marginLeft: '8px' }}>
              <button style={{ background: 'linear-gradient(135deg, #7C3AED, #6366F1)', color: '#fff', border: 'none', padding: '9px 18px', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 14px rgba(99,102,241,0.35)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(99,102,241,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(99,102,241,0.35)'; }}
              >
                Mulai Lab 🔬 <ArrowRight style={{ width: '14px', height: '14px' }} />
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 24px 100px 24px' }}>

        {/* ─── HERO ─── */}
        <header style={{ textAlign: 'center', padding: '72px 0 64px 0' }}>
          {/* Orb */}
          <div style={{ width: '80px', height: '80px', background: 'radial-gradient(circle, #C084FC 0%, #818CF8 40%, transparent 70%)', borderRadius: '50%', margin: '0 auto 24px auto', filter: 'blur(8px)', opacity: 0.7 }} />

          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#F0FDFA', border: '1.5px solid #99F6E4', borderRadius: '20px', padding: '5px 14px', fontSize: '11px', fontWeight: '700', color: '#0D9488', marginBottom: '24px', letterSpacing: '0.5px' }}>
            <Sparkles style={{ width: '11px', height: '11px' }} /> LIDM 2026 · SMP/MTs
          </div>

          {/* Headline — Plumb style with italic mix */}
          <h1 style={{ fontSize: 'clamp(40px, 7vw, 72px)', fontWeight: '900', margin: '0 0 16px 0', lineHeight: '1.0', letterSpacing: '-2px', color: '#111827' }}>
            Praktikum kimia<br />
            <em style={{ fontStyle: 'italic', fontWeight: '800', background: 'linear-gradient(135deg, #7C3AED, #6366F1, #3B82F6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-1px' }}>tanpa perlu takut.</em>
          </h1>

          <p style={{ fontSize: '16px', color: '#6B7280', maxWidth: '480px', margin: '0 auto 36px auto', lineHeight: '1.65', fontWeight: '400' }}>
            Campur bahan kimia virtual pakai <b style={{ color: '#7C3AED' }}>kartu fisik + AI kamera</b> atau drag & drop — lihat pH berubah secara nyata, tanpa takut meledak! 🎉
          </p>

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '56px' }}>
            <Link href="/simulation" style={{ textDecoration: 'none' }}>
              <button style={{ background: 'linear-gradient(135deg, #7C3AED, #6366F1)', color: '#fff', padding: '15px 30px', borderRadius: '40px', fontSize: '15px', fontWeight: '800', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(99,102,241,0.35)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px) scale(1.02)'; e.currentTarget.style.boxShadow = '0 14px 32px rgba(99,102,241,0.45)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(99,102,241,0.35)'; }}
              >
                Buka Lab Virtual ⚗️ <ArrowRight style={{ width: '16px', height: '16px' }} />
              </button>
            </Link>
            <a href="#materi" style={{ textDecoration: 'none' }}>
              <button style={{ backgroundColor: '#fff', color: '#374151', padding: '15px 28px', borderRadius: '40px', fontSize: '15px', fontWeight: '600', border: '1.5px solid #E5E7EB', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                Pelajari Dulu 📖
              </button>
            </a>
          </div>

          {/* BENTO CARDS — Plumb-style floating cards */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap', perspective: '1000px' }}>
            {bentoCards.map(card => (
              <div
                key={card.id}
                onMouseEnter={() => setHoveredBento(card.id)}
                onMouseLeave={() => setHoveredBento(null)}
                style={{
                  width: '220px', padding: '22px', borderRadius: '20px', textAlign: 'left', cursor: 'default',
                  backgroundColor: card.bg, border: `1.5px solid ${card.border}`,
                  transform: hoveredBento === card.id ? 'scale(1.05) rotate(0deg) translateY(-6px)' : `scale(1) rotate(${card.rotate})`,
                  transition: 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  boxShadow: hoveredBento === card.id ? `0 20px 40px ${card.accent}25` : '0 4px 16px rgba(0,0,0,0.06)'
                }}
              >
                <div style={{ fontSize: '36px', marginBottom: '10px' }}>{card.emoji}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '800', color: '#111827' }}>{card.title}</span>
                  <span style={{ fontSize: '10px', fontWeight: '700', color: card.accent, backgroundColor: '#fff', padding: '2px 8px', borderRadius: '8px', border: `1px solid ${card.border}`, fontFamily: 'monospace' }}>{card.subtitle}</span>
                </div>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, lineHeight: '1.5' }}>{card.desc}</p>
              </div>
            ))}
          </div>
        </header>

        {/* ─── CARA MAIN (Steps like Puree Organics) ─── */}
        <section id="cara-main" style={{ marginBottom: '80px' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ display: 'inline-block', backgroundColor: '#FFF7ED', border: '1.5px solid #FED7AA', borderRadius: '10px', padding: '4px 14px', fontSize: '11px', fontWeight: '700', color: '#EA580C', marginBottom: '14px', letterSpacing: '1px' }}>
              CARA MAIN
            </div>
            <h2 style={{ fontSize: '32px', fontWeight: '900', margin: '0 0 10px 0', letterSpacing: '-1px' }}>Gampang banget! 🎯</h2>
            <p style={{ fontSize: '14px', color: '#6B7280', maxWidth: '440px', margin: '0 auto' }}>Cuma 4 langkah buat jadi ilmuwan cilik.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {steps.map((s, i) => (
              <div key={s.step} style={{ padding: '24px', backgroundColor: '#fff', borderRadius: '20px', border: '1.5px solid #F0F0F0', textAlign: 'center', position: 'relative', overflow: 'hidden', transition: 'all 0.2s', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.08)'; e.currentTarget.style.borderColor = '#C7D2FE'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.borderColor = '#F0F0F0'; }}
              >
                {/* Step number watermark */}
                <div style={{ position: 'absolute', top: '-10px', right: '10px', fontSize: '72px', fontWeight: '900', color: '#F3F4F6', lineHeight: 1, userSelect: 'none' }}>{s.step}</div>
                <div style={{ fontSize: '42px', marginBottom: '12px', position: 'relative' }}>{s.emoji}</div>
                <h3 style={{ fontSize: '15px', fontWeight: '800', margin: '0 0 6px 0', color: '#111827', position: 'relative' }}>{s.title}</h3>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0, lineHeight: '1.5', position: 'relative' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── MATERI 01: ASAM BASA ─── */}
        <section id="materi" style={{ marginBottom: '80px' }}>
          <div style={{ display: 'inline-block', backgroundColor: '#F5F3FF', border: '1.5px solid #DDD6FE', borderRadius: '10px', padding: '4px 14px', fontSize: '11px', fontWeight: '700', color: '#7C3AED', marginBottom: '14px', letterSpacing: '1px' }}>
            MATERI 01
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 style={{ fontSize: '32px', fontWeight: '900', margin: 0, letterSpacing: '-1px' }}>Apa itu Asam & Basa? 🧪</h2>
            <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0, maxWidth: '340px', lineHeight: '1.5' }}>Yang bikin beda bukan rasa, tapi ion yang dilepas di dalam air.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            {/* ASAM */}
            <div style={{ padding: '28px', borderRadius: '20px', background: 'linear-gradient(135deg, #FFF0F0, #FEE2E2)', border: '1.5px solid #FECACA' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '32px' }}>⚡</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#EF4444', backgroundColor: 'rgba(255,255,255,0.7)', padding: '3px 10px', borderRadius: '8px', fontFamily: 'monospace', border: '1px solid #FECACA' }}>pH &lt; 7</span>
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#991B1B', margin: '0 0 8px 0' }}>Asam</h3>
              <p style={{ fontSize: '13px', color: '#7F1D1D', margin: '0 0 14px 0', lineHeight: '1.6' }}>Melepaskan ion <code style={{ fontFamily: 'monospace', fontWeight: '800', backgroundColor: 'rgba(255,255,255,0.5)', padding: '1px 5px', borderRadius: '4px' }}>H⁺</code> dalam air. Rasanya asam dan bisa korosif!</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Jeruk 🍋', 'Cola 🥤', 'Cuka 🍶'].map(t => (
                  <span key={t} style={{ fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.6)', border: '1px solid #FECACA', color: '#991B1B', padding: '3px 10px', borderRadius: '20px', fontWeight: '600' }}>{t}</span>
                ))}
              </div>
            </div>

            {/* NETRAL */}
            <div style={{ padding: '28px', borderRadius: '20px', background: 'linear-gradient(135deg, #F0F9FF, #DBEAFE)', border: '1.5px solid #BFDBFE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '32px' }}>⚖️</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#3B82F6', backgroundColor: 'rgba(255,255,255,0.7)', padding: '3px 10px', borderRadius: '8px', fontFamily: 'monospace', border: '1px solid #BFDBFE' }}>pH = 7</span>
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#1E3A5F', margin: '0 0 8px 0' }}>Netral</h3>
              <p style={{ fontSize: '13px', color: '#1E40AF', margin: '0 0 14px 0', lineHeight: '1.6' }}>H⁺ = OH⁻ seimbang sempurna. Tidak asam, tidak basa.</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Air Murni 💧', 'Darah Sehat 🩸'].map(t => (
                  <span key={t} style={{ fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.6)', border: '1px solid #BFDBFE', color: '#1E40AF', padding: '3px 10px', borderRadius: '20px', fontWeight: '600' }}>{t}</span>
                ))}
              </div>
            </div>

            {/* BASA */}
            <div style={{ padding: '28px', borderRadius: '20px', background: 'linear-gradient(135deg, #F0FFF4, #DCFCE7)', border: '1.5px solid #A7F3D0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '32px' }}>🛡️</span>
                <span style={{ fontSize: '11px', fontWeight: '700', color: '#10B981', backgroundColor: 'rgba(255,255,255,0.7)', padding: '3px 10px', borderRadius: '8px', fontFamily: 'monospace', border: '1px solid #A7F3D0' }}>pH &gt; 7</span>
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: '900', color: '#064E3B', margin: '0 0 8px 0' }}>Basa</h3>
              <p style={{ fontSize: '13px', color: '#065F46', margin: '0 0 14px 0', lineHeight: '1.6' }}>Melepaskan ion <code style={{ fontFamily: 'monospace', fontWeight: '800', backgroundColor: 'rgba(255,255,255,0.5)', padding: '1px 5px', borderRadius: '4px' }}>OH⁻</code> dalam air. Terasa licin dan pahit.</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['Sabun 🫧', 'Soda Kue 🧂', 'Kapur 🪨'].map(t => (
                  <span key={t} style={{ fontSize: '11px', backgroundColor: 'rgba(255,255,255,0.6)', border: '1px solid #A7F3D0', color: '#065F46', padding: '3px 10px', borderRadius: '20px', fontWeight: '600' }}>{t}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── MATERI 02: SEHARI-HARI + pH BAR ─── */}
        <section style={{ marginBottom: '80px' }}>
          <div style={{ display: 'inline-block', backgroundColor: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: '10px', padding: '4px 14px', fontSize: '11px', fontWeight: '700', color: '#D97706', marginBottom: '14px', letterSpacing: '1px' }}>
            MATERI 02
          </div>
          <h2 style={{ fontSize: '28px', fontWeight: '900', margin: '0 0 8px 0', letterSpacing: '-0.5px' }}>pH di sekitar kamu setiap hari 🌍</h2>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginBottom: '28px' }}>Kamu minum cola? Itu pH 2.5 lho — hampir sama asamnya dengan cuka!</p>

          {/* PH SCALE VISUAL */}
          <div style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '24px 28px', border: '1.5px solid #F0F0F0', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.04)' }}>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#9CA3AF', marginBottom: '10px', letterSpacing: '1px' }}>SKALA pH 0 → 14</div>
            <div style={{ position: 'relative', height: '24px', borderRadius: '12px', background: 'linear-gradient(to right, #EF4444 0%, #F97316 15%, #EAB308 30%, #84CC16 43%, #22C55E 50%, #3B82F6 65%, #8B5CF6 82%, #A855F7 100%)', marginBottom: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
              {/* pH markers for daily items */}
              {dailyItems.filter(d => d.type !== 'BERACUN').map(item => (
                <div key={item.name} title={`${item.name}: pH ${item.ph}`} style={{ position: 'absolute', top: '50%', left: `${(item.ph / 14) * 100}%`, transform: 'translate(-50%, -50%)', width: '10px', height: '10px', backgroundColor: '#fff', border: `2px solid ${item.color}`, borderRadius: '50%', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', cursor: 'pointer', zIndex: 5 }} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: '#D1D5DB', fontFamily: 'monospace', marginBottom: '16px' }}>
              {Array.from({ length: 15 }, (_, i) => <span key={i}>{i}</span>)}
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '11px' }}>
              <span style={{ color: '#EF4444', fontWeight: '700' }}>■ Asam</span>
              <span style={{ color: '#22C55E', fontWeight: '700' }}>■ Netral</span>
              <span style={{ color: '#8B5CF6', fontWeight: '700' }}>■ Basa</span>
            </div>
          </div>

          {/* GRID ITEM CARDS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '12px', marginBottom: '16px' }}>
            {dailyItems.filter(d => d.type !== 'BERACUN').map(item => (
              <div key={item.name} style={{ padding: '16px', backgroundColor: item.bg, border: `1.5px solid ${item.color}25`, borderRadius: '16px', textAlign: 'center', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 20px ${item.color}20`; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: '28px', marginBottom: '6px' }}>{item.emoji}</div>
                <div style={{ fontSize: '12px', fontWeight: '700', color: '#111827', marginBottom: '3px' }}>{item.name}</div>
                <div style={{ fontSize: '16px', fontWeight: '900', color: item.color, fontFamily: 'monospace' }}>{item.ph}</div>
                <div style={{ fontSize: '9px', fontWeight: '700', color: item.color, textTransform: 'uppercase', opacity: 0.7 }}>{item.type}</div>
              </div>
            ))}
          </div>

          {/* BORAKS WARNING */}
          <div style={{ padding: '20px 22px', background: 'linear-gradient(135deg, #FEF2F2, #FEE2E2)', border: '2px solid #FECACA', borderRadius: '16px', display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
            <div style={{ fontSize: '32px', flexShrink: 0 }}>☠️</div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '900', color: '#991B1B', marginBottom: '4px' }}>Boraks — pH 9.2 · BERACUN & ILEGAL di Makanan!</div>
              <p style={{ fontSize: '12px', color: '#B91C1C', margin: 0, lineHeight: '1.6' }}>
                Sering disalahgunakan pada <b>bakso, mie, kerupuk</b> supaya kenyal. Tanda-tanda: terlalu kenyal, tidak dihinggapi lalat, awet tidak wajar. Racunnya menumpuk di ginjal dan hati. <b>Laporkan ke BPOM kalau menemukan!</b>
              </p>
            </div>
          </div>
        </section>

        {/* ─── MATERI 03: PERJALANAN DI TUBUH (dark section) ─── */}
        <section style={{ marginBottom: '80px', backgroundColor: '#0F172A', borderRadius: '28px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: 0 }}>
            {/* LEFT: organ visual */}
            <div style={{ flex: '0 0 260px', padding: '32px', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ fontSize: '11px', fontWeight: '700', color: '#FBBF24', letterSpacing: '1.5px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>👁️</span> VISUAL ORGAN
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {[
                  { name: 'Mulut', color: '#818CF8', sub: 'pH 6.2–7.4' },
                  { name: 'Kerongkongan', color: '#818CF8', sub: 'netral' },
                  { name: '⚠️ Lambung', color: '#F87171', sub: 'pH 1.5–3.5 · sangat asam!', bold: true },
                  { name: 'Usus Halus', color: '#6B7280', sub: 'pH 6–7 · dinetralkan' },
                  { name: 'Hati & Ginjal', color: '#6B7280', sub: 'filter racun & toksin' },
                ].map((o, i) => (
                  <div key={i} style={{ padding: '10px 12px', borderLeft: `3px solid ${o.color}`, backgroundColor: o.bold ? 'rgba(248,113,113,0.08)' : 'rgba(255,255,255,0.02)', borderRadius: '0 8px 8px 0' }}>
                    <div style={{ fontSize: '12px', fontFamily: 'monospace', fontWeight: o.bold ? '800' : '600', color: o.bold ? '#F87171' : '#E2E8F0' }}>{o.name}</div>
                    <div style={{ fontSize: '10px', color: '#475569', marginTop: '1px' }}>{o.sub}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT: info */}
            <div style={{ flex: 1, minWidth: '280px', padding: '32px' }}>
              <div style={{ display: 'inline-block', backgroundColor: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '8px', padding: '3px 12px', fontSize: '10px', fontWeight: '700', color: '#34D399', marginBottom: '16px', letterSpacing: '1.5px' }}>
                MATERI 03
              </div>
              <h3 style={{ fontSize: '26px', fontWeight: '900', margin: '0 0 14px 0', color: '#fff', letterSpacing: '-0.5px', lineHeight: '1.2' }}>Apa yang terjadi di dalam tubuh? 🏃</h3>
              <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: '1.7', margin: '0 0 20px 0' }}>
                Setelah kamu menelan campuran dari lab virtual, cairan itu melewati sistem pencernaan. Lambung kita sangat asam secara alami — masalah muncul kalau kita tambah zat berbahaya.
              </p>
              <div style={{ backgroundColor: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)', borderRadius: '14px', padding: '16px 18px', display: 'flex', gap: '12px' }}>
                <Info style={{ width: '16px', height: '16px', color: '#FBBF24', flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <b style={{ fontSize: '12px', color: '#FDE68A', display: 'block', marginBottom: '4px' }}>💡 Fun fact untuk SMP!</b>
                  <p style={{ fontSize: '12px', color: '#92400E', margin: 0, lineHeight: '1.6', color: '#D4A017' }}>
                    Lambung mengandung HCl (asam klorida) dengan pH 1.5–3.5 — lebih asam dari cuka! Tapi dinding lambung punya lapisan pelindung lendir supaya nggak "dimakan" sendiri.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA BANNER (Plumb style) ─── */}
        <section style={{ marginBottom: '80px', textAlign: 'center', padding: '56px 32px', background: 'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 50%, #FCE7F3 100%)', borderRadius: '28px', border: '1.5px solid #DDD6FE', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-30px', left: '50%', transform: 'translateX(-50%)', width: '200px', height: '200px', background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: '52px', marginBottom: '16px' }}>⚗️✨</div>
            <h2 style={{ fontSize: '32px', fontWeight: '900', color: '#111827', margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
              Siap jadi<br /><em style={{ fontStyle: 'italic', color: '#7C3AED' }}>ilmuwan cilik?</em>
            </h2>
            <p style={{ fontSize: '14px', color: '#6B7280', margin: '0 0 28px 0', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto', lineHeight: '1.6' }}>
              Campur hingga <b style={{ color: '#7C3AED' }}>3 bahan</b> sekaligus. Gunakan <b>kartu + kamera AI</b> atau <b>drag & drop</b>. Gratis dan seru!
            </p>
            <Link href="/simulation" style={{ textDecoration: 'none' }}>
              <button style={{ background: 'linear-gradient(135deg, #7C3AED, #6366F1)', color: '#fff', padding: '15px 32px', borderRadius: '40px', fontSize: '15px', fontWeight: '800', border: 'none', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', boxShadow: '0 8px 24px rgba(99,102,241,0.35)', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.04)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                Buka Lab Virtual Sekarang 🚀 <ArrowRight style={{ width: '16px', height: '16px' }} />
              </button>
            </Link>
          </div>
        </section>

        {/* ─── KOMITMEN (Puree Organics checklist feel) ─── */}
        <section id="komitmen" style={{ marginBottom: '40px', backgroundColor: '#fff', border: '1.5px solid #E5E7EB', borderRadius: '24px', overflow: 'hidden' }}>
          {/* Header strip */}
          <div style={{ padding: '24px 28px', background: 'linear-gradient(135deg, #FEF2F2, #FFF7ED)', borderBottom: '1.5px solid #FEE2E2', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ fontSize: '36px' }}>🤝</div>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: '900', margin: '0 0 2px 0', color: '#111827', letterSpacing: '-0.3px' }}>Janji Kesehatanku</h3>
              <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>Dari pengetahuan ke tindakan nyata — klik untuk buat janjimu!</p>
            </div>
          </div>

          <div style={{ padding: '24px 28px' }}>
            {/* Warning box */}
            <div style={{ padding: '14px 16px', backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', marginBottom: '20px', display: 'flex', gap: '10px' }}>
              <AlertTriangle style={{ width: '16px', height: '16px', color: '#DC2626', flexShrink: 0, marginTop: '2px' }} />
              <p style={{ fontSize: '12px', color: '#991B1B', margin: 0, lineHeight: '1.6' }}>
                <b>Ingat!</b> Boraks (Na₂B₄O₇) itu bahan industri yang DILARANG ada di makanan. Racunnya kumulatif — menumpuk perlahan di ginjal dan hati. Jangan tertipu makanan yang terlalu kenyal atau awet tidak wajar.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {commitList.map(({ key, emoji, text }) => {
                const checked = commitments[key as keyof typeof commitments];
                return (
                  <div
                    key={key}
                    onClick={() => toggleCommitment(key as keyof typeof commitments)}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', padding: '16px 18px', backgroundColor: checked ? '#F0FDF4' : '#FAFAFA', border: `1.5px solid ${checked ? '#86EFAC' : '#E5E7EB'}`, borderRadius: '14px', cursor: 'pointer', transition: 'all 0.2s', transform: checked ? 'scale(1.01)' : 'scale(1)' }}
                  >
                    <span style={{ fontSize: '22px', flexShrink: 0 }}>{emoji}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '13px', color: checked ? '#065F46' : '#374151', margin: 0, lineHeight: '1.5', fontWeight: checked ? '600' : '400' }}>{text}</p>
                    </div>
                    {checked
                      ? <CheckSquare style={{ width: '20px', height: '20px', color: '#10B981', flexShrink: 0 }} />
                      : <Square style={{ width: '20px', height: '20px', color: '#D1D5DB', flexShrink: 0 }} />
                    }
                  </div>
                );
              })}
            </div>

            {/* Progress strip */}
            <div style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} style={{ flex: 1, height: '8px', borderRadius: '4px', backgroundColor: i < Object.values(commitments).filter(Boolean).length ? '#10B981' : '#E5E7EB', transition: 'background-color 0.4s ease' }} />
                ))}
              </div>
              <div style={{ fontSize: '12px', color: Object.values(commitments).every(Boolean) ? '#065F46' : '#9CA3AF', fontWeight: '600', textAlign: 'center' }}>
                {Object.values(commitments).every(Boolean)
                  ? '🎉 Kamu sudah buat semua komitmen! Keren banget!'
                  : `${Object.values(commitments).filter(Boolean).length} dari 4 janji dibuat`
                }
              </div>
            </div>
          </div>
        </section>

      </div>

      {/* ─── FOOTER ─── */}
      <footer style={{ backgroundColor: '#0F172A', padding: '40px 24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '12px' }}>
          <span style={{ fontSize: '22px' }}>⚗️</span>
          <span style={{ fontSize: '15px', fontWeight: '900', color: '#E2E8F0', letterSpacing: '-0.3px' }}>VIREXA Labs</span>
        </div>
        <p style={{ fontSize: '12px', color: '#475569', margin: '0 0 8px 0', lineHeight: '1.6' }}>
          Lab Virtual Asam & Basa · Pendekatan VAK (Visual · Auditori · Kinestetik) untuk SMP/MTs
        </p>
        <p style={{ fontSize: '11px', color: '#334155', margin: 0, fontFamily: 'monospace' }}>
          LIDM 2026 ✦ Made with 💜 for science education
        </p>
      </footer>
    </main>
  );
}
