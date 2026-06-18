// data/virexaData.ts

export interface Bahan {
  nama: string;
  ph: number;
  sifat: string;
  warna: string;
  rumus: string;
  noKartu: number;
}

export interface HasilEksperimen {
  ph: number;
  reaksi: string;
  verdict: 'safe' | 'caution';
  audio: string;
  deskripsi: string;
  gumpalLevel: 'none' | 'light' | 'heavy';
}

export const daftarBahan: Record<string, Bahan> = {
  susu:   { nama: "Susu",        ph: 6.7, sifat: "netral",      warna: "#fdfcf6", rumus: "kasein + laktosa", noKartu: 1 },
  cuka:   { nama: "Cuka",        ph: 2.9, sifat: "asam",        warna: "#f0eede", rumus: "CH₃COOH", noKartu: 2 },
  cola:   { nama: "Cola",        ph: 2.5, sifat: "asam",        warna: "#5b3a2e", rumus: "H₂CO₃ + H₃PO₄", noKartu: 3 },
  yogurt: { nama: "Yogurt",      ph: 4.4, sifat: "asam",        warna: "#f5ecdc", rumus: "C₃H₆O₃", noKartu: 4 },
  kelapa: { nama: "Air kelapa",  ph: 5.0, sifat: "asam-lemah",  warna: "#eef6ef", rumus: "asam organik + K⁺", noKartu: 5 },
  air:    { nama: "Air biasa",   ph: 7.0, sifat: "netral",      warna: "#e6f3fb", rumus: "H₂O", noKartu: 6 }
};

// ALGORITMA PINTAR MULTI-ZAT ASLI KAMU
export function hitungReaksiMultiZat(listBahan: Bahan[]): HasilEksperimen {
  if (listBahan.length === 0) {
    return { ph: 7.0, reaksi: "Tabung Kosong", verdict: 'safe', audio: "Tabung kosong siap menerima bahan.", deskripsi: "", gumpalLevel: 'none' };
  }

  // 1. Hitung perkiraan pH menggunakan pendekatan konsentrasi ion hidrogen hidronium secara logaritmik
  const totalZat = listBahan.length;
  const sumH = listBahan.reduce((acc, b) => acc + Math.pow(10, -b.ph), 0);
  const rataRataH = sumH / totalZat;
  let phCampuran = -Math.log10(rataRataH);
  
  phCampuran = Math.round(phCampuran * 10) / 10;

  // 2. Cek komponen penting untuk menentukan reaksi spesifik
  const adaSusu = listBahan.some(b => b.nama === "Susu");
  const adaCuka = listBahan.some(b => b.nama === "Cuka");
  const adaCola = listBahan.some(b => b.nama === "Cola");
  const adaYogurt = listBahan.some(b => b.nama === "Yogurt");

  // 3. Tentukan tingkat penggumpalan protein susu (Koagulasi Kasein)
  let gumpalLevel: 'none' | 'light' | 'heavy' = 'none';
  let teksReaksi = "Pencampuran Zat Homogen";
  
  if (adaSusu) {
    const jumlahAsamPemicu = (adaCuka ? 1 : 0) + (adaCola ? 1 : 0) + (adaYogurt ? 1 : 0);
    if (jumlahAsamPemicu >= 2) {
      gumpalLevel = 'heavy';
      teksReaksi = "Koagulasi Protein Ekstrim (Dadih Padat)";
    } else if (jumlahAsamPemicu === 1) {
      gumpalLevel = 'light';
      teksReaksi = "Penggumpalan Protein Kasein";
    }
  }

  // 4. Tentukan Status Keamanan (Verdict)
  const verdict = phCampuran < 3.8 ? 'caution' : 'safe';

  // 5. Generator Narasi Audio Otomatis
  let audio = "";
  let deskripsi = listBahan.map(b => b.nama).join(' + ');

  if (totalZat === 1) {
    audio = `${listBahan[0].nama} berhasil dituang ke dalam tabung ukur. Nilai p H awalnya adalah ${listBahan[0].ph}.`;
  } 
  else if (totalZat === 6) {
    audio = "Luar biasa! Semua kartu diangkat sekaligus! Enam bahan tumpah ruah ke dalam tabung. Terjadi perang senyawa organik! Susu menggumpal hebat karena cuka dan cola, tapi tingkat keasamannya sedikit diredam oleh air biasa dan air kelapa. Campuran super kompleks ini menghasilkan p H akhir sekitar " + phCampuran + ". Ini eksperimen yang sangat gila dan keren!";
    teksReaksi = "Simfoni Reaksi Enam Zat Sekaligus";
  } 
  else {
    if (gumpalLevel === 'heavy') {
      audio = `Eksperimen yang dahsyat! Pencampuran ${totalZat} bahan ini membuat susu dikeroyok oleh asam kuat dari bahan lainnya. Lihat, protein susu mengalami denaturasi total menjadi gumpalan dadih padat! p H turun ke angka ${phCampuran}.`;
    } else if (gumpalLevel === 'light') {
      audio = `Menarik! Gabungan ${totalZat} bahan ini memicu gumpalan protein ringan pada susu karena lingkungan cairan mulai bersifat asam dengan p H ${phCampuran}.`;
    } else if (phCampuran < 3.5) {
      audio = `Wah, didominasi oleh zat asam! Gabungan bahan-bahan ini membuat tabung menjadi sangat masam dengan p H mencapai ${phCampuran}. Rasanya pasti sangat menusuk di lidah dan kurang ramah untuk lambung kosong.`;
    } else {
      audio = `Bagus sekali! Pencampuran ${totalZat} bahan ini berjalan sangat stabil dan aman. Kehadiran zat pengencer menjaga p H larutan tetap seimbang di angka ${phCampuran}. Ini aman untuk dikonsumsi!`;
    }
  }

  return { ph: phCampuran, reaksi: teksReaksi, verdict, audio, deskripsi, gumpalLevel };
}