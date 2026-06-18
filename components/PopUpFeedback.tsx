// components/PopUpFeedback.tsx
import React from 'react';
import { HasilEksperimen } from '../app/data/virexaData';
import { X, Beaker, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface PopUpFeedbackProps {
  data: HasilEksperimen;
  onClose: () => void;
}

export default function PopUpFeedback({ data, onClose }: PopUpFeedbackProps) {
  const isHatiHati = data.verdict === 'caution';

  return (
    <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-[#FBFBFA] border-2 border-slate-800 max-w-md w-full rounded-[2.5rem] p-6 shadow-xl relative animate-in fade-in zoom-in-95 duration-150">
        
        {/* Tombol X Silang */}
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 p-1 bg-slate-100 rounded-full transition-colors">
          <X className="w-4 h-4" />
        </button>

        {/* Judul Status */}
        <div className="flex items-center gap-3 mb-4 mt-2">
          <div className={`p-2 rounded-xl border-2 border-slate-800 ${isHatiHati ? 'bg-amber-300' : 'bg-blue-300'}`}>
            {isHatiHati ? <AlertTriangle className="w-5 h-5 text-slate-800" /> : <CheckCircle2 className="w-5 h-5 text-slate-800" />}
          </div>
          <div>
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 block">Hasil Reaksi Kimia</span>
            <h3 className="text-sm font-black text-slate-800 leading-tight">{data.reaksi}</h3>
          </div>
        </div>

        {/* Panel Informasi pH Bento Box */}
        <div className="grid grid-cols-2 gap-3 my-4">
          <div className="bg-white border-2 border-slate-800 p-3 rounded-2xl text-center shadow-[2px_2px_0px_0px_rgba(30,41,59,1)]">
            <span className="text-[10px] font-bold text-slate-400 block">Kadar pH</span>
            <span className="text-2xl font-black text-slate-800">{data.ph}</span>
          </div>
          <div className="bg-white border-2 border-slate-800 p-3 rounded-2xl text-center flex flex-col justify-center shadow-[2px_2px_0px_0px_rgba(30,41,59,1)]">
            <span className="text-[10px] font-bold text-slate-400 block">Status Zat</span>
            <span className={`text-[10px] font-black uppercase tracking-wider mt-0.5 ${isHatiHati ? 'text-amber-600' : 'text-blue-600'}`}>
              {isHatiHati ? '⚠️ Hati-Hati' : '✅ Aman'}
            </span>
          </div>
        </div>

        {/* Resep Deskripsi Zat */}
        <div className="bg-white border-2 border-slate-800 p-4 rounded-2xl text-xs space-y-2 text-slate-700 leading-relaxed shadow-[2px_2px_0px_0px_rgba(30,41,59,1)]">
          <p><strong>Formulasi:</strong> <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-800">{data.deskripsi || 'Kosong'}</code></p>
          {data.gumpalLevel !== 'none' && (
            <p className="text-amber-700 font-medium">
              <strong>Kondisi Susu:</strong> {data.gumpalLevel === 'heavy' ? 'Terjadi endapan dadih kental yang padat!' : 'Mulai tampak bulir-bulir serpihan susu.'}
            </p>
          )}
        </div>

        <button 
          onClick={onClose} 
          className="w-full mt-5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
        >
          Selesai Eksperimen 👍
        </button>
      </div>
    </div>
  );
}