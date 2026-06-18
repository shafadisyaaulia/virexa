// components/IlustrasiLab.tsx
import React from 'react';

interface IlustrasiLabProps {
  warnaCampuran: string;
  isBereaksi: boolean;
  gumpalLevel: 'none' | 'light' | 'heavy';
  tinggiCairan: number; // Menyesuaikan volume berdasarkan jumlah kartu
}

export default function IlustrasiLab({ warnaCampuran, isBereaksi, gumpalLevel, tinggiCairan }: IlustrasiLabProps) {
  return (
    <div className="w-full bg-[#F3F4F6] border-2 border-slate-800 rounded-[2rem] p-6 flex flex-col items-center justify-center relative overflow-hidden min-h-[260px] shadow-sm">
      {/* Vibe Lab Retro Grid Pop-Art Joey Chou */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(to_right,#000_1px,transparent_1px),linear-gradient(to_bottom,#000_1px,transparent_1px)] bg-[size:18px_1px]" />
      
      {/* Botol Ukur Background Pajangan */}
      <div className="absolute top-4 left-6 flex gap-1 opacity-20">
        <div className="w-2 h-7 bg-amber-500 rounded-sm" />
        <div className="w-4 h-5 bg-blue-500 rounded-sm" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <svg width="110" height="140" viewBox="0 0 100 120" className="overflow-visible">
          {/* Mulut & Leher Tabung */}
          <ellipse cx="50" cy="15" rx="16" ry="5" className="fill-none stroke-slate-800 stroke-[3]" />
          <path d="M34 15 L34 35 M66 15 L66 35" className="stroke-slate-800 stroke-[3]" />
          
          {/* Gelas Ukur Lab Kartun */}
          <path 
            d="M34 35 C12 45, 8 95, 28 110 C38 115, 62 115, 72 110 C92 95, 88 45, 66 35 Z" 
            className="fill-white/30 stroke-slate-800 stroke-[3]" 
          />

          {/* CAIRAN DINAMIS: Tinggi cairan naik turun tergantung jumlah kartu */}
          {tinggiCairan > 0 && (
            <path 
              d={`M${30 - tinggiCairan/3} ${110 - tinggiCairan} C30 ${105 - tinggiCairan}, 70 ${115 - tinggiCairan}, ${70 + tinggiCairan/3} ${110 - tinggiCairan} C85 95, 82 110, 70 112 C55 114, 45 114, 30 112 C14 110, 15 95, ${30 - tinggiCairan/3} ${110 - tinggiCairan} Z`} 
              fill={warnaCampuran} 
              className="transition-all duration-500 ease-in-out"
            />
          )}

          {/* Garis Skala Pengukur Volume */}
          <line x1="46" y1="55" x2="54" y2="55" className="stroke-slate-400 stroke-[1.5]" />
          <line x1="42" y1="75" x2="58" y2="75" className="stroke-slate-500 stroke-2" />
          <line x1="46" y1="95" x2="54" y2="95" className="stroke-slate-400 stroke-[1.5]" />

          {/* Gumpalan Kasein Ringan */}
          {gumpalLevel === 'light' && (
            <g className="opacity-70 animate-pulse">
              <circle cx="45" cy="95" r="3" className="fill-slate-400" />
              <circle cx="58" cy="102" r="2.5" className="fill-slate-400" />
            </g>
          )}

          {/* Gumpalan Kasein Berat (Ekstrim) */}
          {gumpalLevel === 'heavy' && (
            <g className="opacity-90">
              <rect x="35" y="85" width="14" height="6" rx="2" className="fill-amber-200 stroke-slate-700 stroke-1" />
              <rect x="52" y="94" width="16" height="5" rx="2" className="fill-amber-100 stroke-slate-700 stroke-1" />
              <circle cx="40" cy="104" r="4" className="fill-amber-200" />
              <circle cx="60" cy="103" r="3" className="fill-slate-300" />
            </g>
          )}

          {/* Efek Buih Gelembung Udara */}
          {isBereaksi && (
            <g className="animate-bounce">
              <circle cx="38" cy="70" r="2" className="fill-white/70" />
              <circle cx="62" cy="60" r="3" className="fill-white/60" />
              <circle cx="50" cy="50" r="1.5" className="fill-white/80" />
            </g>
          )}
        </svg>

        {/* Efek Ledakan Kreatif Asap Lab */}
        {isBereaksi && (
          <div className="absolute -top-4 bg-slate-800 text-white text-[9px] font-black px-2.5 py-0.5 rounded-full border-2 border-white tracking-wider animate-bounce">
            REAKSI AKTIF! 🫧
          </div>
        )}
      </div>

      <div className="mt-4">
        <span className="text-[9px] font-mono font-black text-slate-500 bg-white border-2 border-slate-800 px-3 py-1 rounded-full uppercase tracking-wider">
          {tinggiCairan === 0 ? "Tabung Kosong" : `${tinggiCairan}ml Larutan`}
        </span>
      </div>
    </div>
  );
}