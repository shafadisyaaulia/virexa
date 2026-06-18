// app/simulation/page.tsx
"use client";

import React from 'react';
import Link from 'next/link';
import LabSimulator from '../../components/LabSimulator'; // Pastikan path ini mengarah ke file komponen asli kamu
import { ArrowLeft, Sliders } from 'lucide-react';

export default function SimulationPage() {
  return (
    <main style={{ backgroundColor: '#FDFBF7', color: '#1A1A1A', minHeight: '100vh', padding: '24px', fontFamily: 'system-ui, -apple-system, sans-serif', boxSizing: 'border-box' }}>
      
      {/* CONTAINER WIDE LINGKUP STUDIO */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        
        {/* TOP BAR / CONTROL HEADER */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', paddingBottom: '15px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link href="/" style={{ textDecoration: 'none' }}>
              <button style={{
                backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.08)', padding: '8px 14px', borderRadius: '12px',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: '600', color: '#444'
              }}>
                <ArrowLeft style={{ width: '14px', height: '14px' }} /> Kembali ke Teori
              </button>
            </Link>
            <div style={{ height: '20px', width: '1px', backgroundColor: '#ddd' }}></div>
            <h1 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sliders style={{ width: '16px', height: '16px', color: '#8B5CF6' }} /> Ruang Praktikum Imersif VIREXA
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{ fontSize: '11px', backgroundColor: '#F2FBF5', border: '1px solid #D1FAE5', color: '#064E3B', padding: '6px 12px', borderRadius: '12px', fontWeight: 'bold' }}>
              🛡️ AI Safety Standard: Aktif
            </span>
          </div>
        </header>

        {/* PANGGIL INTEGRASI UTAMA SECARA PENUH */}
        <div style={{ width: '100%', boxSizing: 'border-box' }}>
          <LabSimulator />
        </div>

      </div>
    </main>
  );
}