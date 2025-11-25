// src/pages/DetailPasienRisikoPage.jsx

import React from 'react';
// Kita akan menggunakan CSS yang SAMA dengan halaman detail normal
import styles from '../css/DetailPasienPage.module.css'; 
import JaninGrowthChart from '../components/JaninGrowthChart';
import { 
  FiFileText, FiPrinter, FiCheckCircle, FiCheck,
  FiZap, FiVideo, FiPhone, FiCalendar, FiClock,
  FiSend, FiClipboard,
  FiAlertTriangle // Pastikan ini di-impor
} from 'react-icons/fi';
import { FaBolt } from 'react-icons/fa';

// Data Dummy
const riwayatData = [
  { date: '15/01/2025', week: '28', status: 'normal' },
  { date: '15/04/2025', week: '30', status: 'normal' },
  { date: '15/07/2025', week: '36', status: 'normal' },
];

function DetailPasienRisikoPage() {
  return (
    <div className={styles.pageContainer}>
      {/* 1. HEADER (Aman) */}
      <header className={styles.pageHeader}>
        <div className={styles.headerInfo}>
          <h1>Sari Dewi</h1>
          <p>No. Pasien: 2024-0891</p>
          <p>Usia Kehamilan: 32 minggu</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.buttonPrimary}>
            <FiFileText /> Buat Laporan
          </button>
          <button className={styles.iconButton}>
            <FiPrinter />
          </button>
        </div>
      </header>

      {/* 2. GRID KONTEN 2x2 */}
      <div className={styles.mainGrid}>
        
        {/* --- PERBAIKAN 1: Card Penilaian Risiko --- */}
        {/* Tambahkan class .bahaya */}
        <div className={`${styles.card} ${styles.penilaianCard} ${styles.bahaya}`}>
          <div className={styles.penilaianHeader}>
            {/* Ganti ikon */}
            <FiAlertTriangle className={styles.penilaianIcon} /> 
            <strong>Penilaian Risiko IUGR</strong>
          </div>
          <div className={styles.penilaianIconWrapper}>
            {/* Ganti ikon */}
            <FiAlertTriangle /> 
          </div>
          <div className={styles.penilaianStatus}>
            {/* Ganti teks */}
            <span className={styles.statusRisiko}>Risiko Tinggi</span>
            <span className={styles.statusNormal}>Bahaya</span>
          </div>
          <div className={styles.penilaianRekomendasi}>
            <strong>Rekomendasi:</strong>
            {/* Ganti teks rekomendasi */}
            <p>Rujuk kunjungan ANC rutin setiap 2 minggu</p>
          </div>
        </div>
        {/* --- BATAS PERBAIKAN 1 --- */}

        {/* Trajektori Pertumbuhan Janin */}
        <div className={styles.card}>
          <h3 className={styles.cardTitle}>Trajektori Pertumbuhan Janin</h3>
          <JaninGrowthChart />
        </div>
      </div>

      {/* --- PERBAIKAN 2: Card Biometri Janin --- */}
      <div className={`${styles.card} ${styles.biometriContainer}`}>
        <h3 className={`${styles.cardTitle} ${styles.biometriMainTitle}`}>
          <FiZap /> Biometri Janin
        </h3>
        <div className={styles.biometriGrid}>
          {/* Tambahkan class .bahaya */}
          <div className={`${styles.biometriItem} ${styles.bahaya}`}>
            <div className={styles.biometriItemHeader}>
              <div className={styles.biometriItemIcon}></div>
              <span className={styles.biometriItemTitle}>AC</span>
              {/* Ganti teks tag */}
              <span className={styles.biometriItemTag}>Bahaya</span> 
            </div>
            <strong className={styles.biometriItemValue}>285<span className={styles.unit}>mm</span></strong>
            <p className={styles.biometriItemSubtext}>-5 mm dari kunjungan sebelumnya</p>
            <p className={styles.biometriItemNormal}>Normal: 275 - 305 mm</p>
          </div>
          
          {/* Tambahkan class .bahaya */}
          <div className={`${styles.biometriItem} ${styles.bahaya}`}>
            <div className={styles.biometriItemHeader}>
              <div className={styles.biometriItemIcon}></div>
              <span className={styles.biometriItemTitle}>HC</span>
              {/* Ganti teks tag */}
              <span className={styles.biometriItemTag}>Bahaya</span>
            </div>
            <strong className={styles.biometriItemValue}>295<span className={styles.unit}>mm</span></strong>
            <p className={styles.biometriItemSubtext}>-9 mm dari kunjungan sebelumnya</p>
            <p className={styles.biometriItemNormal}>Normal: 290 - 320 mm</p>
          </div>
        </div>
      </div>
      {/* --- BATAS PERBAIKAN 2 --- */}

      {/* 4. CARD PENILAIAN RISIKO & TINDAKAN */}
      <div className={styles.card}>
        <h3 className={`${styles.cardTitle} ${styles.risikoTindakanTitle}`}>
          <FiCheckCircle /> Penilaian Risiko & Tindakan
        </h3>
        <ul className={styles.risikoTindakanList}>
          <li className={styles.risikoItem}>
            <span className={`${styles.risikoDot} ${styles.dotGreen}`}></span>
            Riwayat IUGR Sebelumnya
            <span className={styles.risikoTag}>Tidak Ada</span>
          </li>
          
          {/* --- PERBAIKAN 3: Ganti ke class .red --- */}
          <li className={`${styles.risikoItem} ${styles.red}`}>
            <span className={`${styles.risikoDot} ${styles.dotRed}`}></span>
            Hipertensi Maternal
            <span className={`${styles.risikoTag} ${styles.tagRed}`}>Peringatan</span>
          </li>
          <li className={styles.risikoItem}>
            <span className={`${styles.risikoDot} ${styles.dotGreen}`}></span>
            Riwayat Merokok
            <span className={styles.risikoTag}>Tidak Ada</span>
          </li>
          <li className={`${styles.risikoItem} ${styles.red}`}>
            <span className={`${styles.risikoDot} ${styles.dotRed}`}></span>
            Usia Maternal Lanjut
            <span className={`${styles.risikoTag} ${styles.tagRed}`}>Peringatan</span>
          </li>
        </ul>
      </div>
      {/* --- BATAS PERBAIKAN 3 --- */}
     
         {/* 5. CARD AKSI CEPAT (Aman) */}
         <div className={styles.card}>
           <h3 className={styles.cardTitle}>Aksi Cepat</h3>
           <div className={styles.aksiCepatButtons}>
             <button className={`${styles.aksiButton} ${styles.aksiGreen}`}>
               <FiVideo /> Video Call
             </button>
             <button className={`${styles.aksiButton} ${styles.aksiBlue}`}>
               <FiPhone /> Voice Call
             </button>
             <button className={`${styles.aksiButton} ${styles.aksiButtonJadwal} ${styles.aksiPurple}`}>
               <FiCalendar /> Jadwalkan Konsultasi
             </button>
           </div>
         </div>
   
         {/* 6. CARD TIMELINE KUNJUNGAN (Aman) */}
         <div className={styles.card}>
           <h3 className={styles.cardTitle}><FiClock /> Timeline Kunjungan</h3>
           <div className={styles.riwayatSubGroup}>
             <strong>Riwayat Kunjungan & Jadwal</strong>
             <div className={styles.riwayatList}>
               {riwayatData.map((item, index) => (
                 <div className={styles.riwayatItem} key={index}>
                   <div className={styles.riwayatIcon}><FiCalendar /></div>
                   <div className={styles.riwayatInfo}>
                     <strong>{item.date} (Minggu {item.week})</strong>
                     <span>TFU normal, kondisi baik</span>
                   </div>
                 </div>
               ))}
             </div>
           </div>
           <div className={styles.riwayatSubGroup}>
             <strong>Rujukan Kunjungan & Jadwal</strong>
             <div className={styles.riwayatList}>
               <div className={`${styles.riwayatItem} ${styles.riwayatItemRujukan}`}>
                 <div className={styles.riwayatIcon}><FaBolt /></div>
                 <div className={styles.riwayatInfo}>
                   <strong>Rujukan ke SpOG</strong>
                   <span>Segera - dalam 1-2 hari</span>
                 </div>
               </div>
             </div>
           </div>
         </div>
       </div>
     );
   }
   
  
export default DetailPasienRisikoPage;